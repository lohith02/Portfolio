(function (global) {
  "use strict";

  const svgNamespace = "http://www.w3.org/2000/svg";
  const gradientStops = [
    ["0%", "#eab308"],
    ["25%", "#ef4444"],
    ["50%", "#3b82f6"],
    ["75%", "#06b6d4"],
    ["100%", "#8b5cf6"]
  ];

  function createSvgElement(tagName, attributes = {}) {
    const element = document.createElementNS(svgNamespace, tagName);
    Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
    return element;
  }

  function initTextHoverEffect(container, options = {}) {
    if (!container) return null;

    const text = options.text || container.dataset.textHoverEffect || container.dataset.text || "CLKZZZ";
    const id = `text-hover-${Math.random().toString(36).slice(2, 9)}`;
    const gradientId = `${id}-gradient`;
    const revealId = `${id}-reveal`;
    const maskId = `${id}-mask`;

    const svg = createSvgElement("svg", {
      width: "100%",
      height: "100%",
      viewBox: "0 0 300 100",
      xmlns: svgNamespace,
      class: "select-none text-hover-effect-svg",
      "aria-hidden": "true"
    });
    const defs = createSvgElement("defs");
    const gradient = createSvgElement("linearGradient", {
      id: gradientId,
      gradientUnits: "userSpaceOnUse",
      x1: "0%",
      y1: "0%",
      x2: "100%",
      y2: "0%"
    });
    const reveal = createSvgElement("radialGradient", {
      id: revealId,
      gradientUnits: "userSpaceOnUse",
      r: "20%",
      cx: "50%",
      cy: "50%"
    });
    const mask = createSvgElement("mask", { id: maskId });
    const maskRect = createSvgElement("rect", {
      x: "0",
      y: "0",
      width: "100%",
      height: "100%",
      fill: `url(#${revealId})`
    });

    reveal.append(
      createSvgElement("stop", { offset: "0%", "stop-color": "white" }),
      createSvgElement("stop", { offset: "100%", "stop-color": "black" })
    );
    mask.appendChild(maskRect);
    defs.append(gradient, reveal, mask);
    svg.appendChild(defs);

    function addTextLayer(className, strokeWidth, stroke, maskUrl) {
      const attributes = {
        x: "50%",
        y: "50%",
        "text-anchor": "middle",
        "dominant-baseline": "middle",
        "stroke-width": strokeWidth,
        class: className
      };
      if (stroke) attributes.stroke = stroke;
      if (maskUrl) attributes.mask = maskUrl;

      const layer = createSvgElement("text", attributes);
      layer.textContent = text;
      svg.appendChild(layer);
      return layer;
    }

    const outline = addTextLayer("text-hover-bg", "0.3");
    addTextLayer("text-hover-motion", "0.3");
    addTextLayer("text-hover-gradient", "0.3", `url(#${gradientId})`, `url(#${maskId})`);
    outline.style.opacity = "0";
    container.replaceChildren(svg);

    function moveReveal(event) {
      const bounds = svg.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const x = Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100));
      const y = Math.max(0, Math.min(100, ((event.clientY - bounds.top) / bounds.height) * 100));
      reveal.setAttribute("cx", `${x}%`);
      reveal.setAttribute("cy", `${y}%`);
    }

    function onPointerEnter(event) {
      outline.style.opacity = "0.7";
      gradientStops.forEach(([offset, color]) => {
        gradient.appendChild(createSvgElement("stop", {
          offset,
          "stop-color": color
        }));
      });
      moveReveal(event);
    }

    function onPointerLeave() {
      outline.style.opacity = "0";
      gradient.replaceChildren();
      reveal.setAttribute("cx", "50%");
      reveal.setAttribute("cy", "50%");
    }

    svg.addEventListener("pointerenter", onPointerEnter);
    svg.addEventListener("pointermove", moveReveal);
    svg.addEventListener("pointerleave", onPointerLeave);

    const instance = {
      destroy() {
        svg.removeEventListener("pointerenter", onPointerEnter);
        svg.removeEventListener("pointermove", moveReveal);
        svg.removeEventListener("pointerleave", onPointerLeave);
      }
    };

    container._textHoverEffectInstance = instance;
    return instance;
  }

  function autoInit() {
    document.querySelectorAll("[data-text-hover-effect]").forEach((container) => {
      if (!container._textHoverEffectInstance) initTextHoverEffect(container);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", autoInit);
  } else {
    autoInit();
  }

  global.initTextHoverEffect = initTextHoverEffect;
})(window);
