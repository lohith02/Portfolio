(function () {
  "use strict";

  const root = document.querySelector("[data-liquid-glass-carousel]");
  if (!root) return;

  const stage = root.querySelector(".liquid-glass-carousel__stage");
  const canvas = root.querySelector(".liquid-glass-carousel__canvas");
  const sourceList = root.querySelector(".liquid-glass-carousel__sources");
  const sourceLinks = Array.from(sourceList.querySelectorAll(".skewed-carousel-card"));
  const previousButton = root.querySelector("[data-carousel-previous]");
  const nextButton = root.querySelector("[data-carousel-next]");
  const dotsContainer = root.querySelector("[data-carousel-dots]");
  const captionMeta = root.querySelector("[data-carousel-meta]");
  const captionTitle = root.querySelector("[data-carousel-title]");
  const captionLink = root.querySelector("[data-carousel-link]");
  const status = root.querySelector("[data-carousel-status]");
  const focusPanel = root.querySelector(".liquid-glass-carousel__focus");
  const focusMeta = root.querySelector("[data-focus-meta]");
  const focusTitle = root.querySelector("[data-focus-title]");
  const focusLink = root.querySelector("[data-focus-link]");
  const closeButton = root.querySelector("[data-carousel-close]");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const items = sourceLinks.map((link) => ({
    link,
    image: link.querySelector("img"),
    href: link.getAttribute("href"),
    title: link.querySelector(".skewed-card-title")?.textContent.trim() || link.querySelector("img")?.alt || "Archived work",
    category: link.querySelector(".skewed-card-badge")?.textContent.trim() || "",
    meta: link.querySelector(".skewed-card-meta")?.textContent.trim() || "",
  })).filter((item) => item.image && item.href);

  function showFallback(reason) {
    if (reason) console.warn("Liquid glass carousel is using its image fallback:", reason);
    root.classList.add("is-fallback");
  }

  if (!stage || !canvas || !sourceList || items.length === 0 || !window.THREE) {
    showFallback();
    return;
  }

  function imageLoaded(image) {
    return new Promise((resolve) => {
      if (image.complete) {
        resolve(image.naturalWidth > 0);
        return;
      }
      image.addEventListener("load", () => resolve(true), { once: true });
      image.addEventListener("error", () => resolve(false), { once: true });
    });
  }

  let loadingStarted = false;
  function loadCarouselImages() {
    if (loadingStarted) return;
    loadingStarted = true;
    items.forEach((item) => { item.image.loading = "eager"; });
    Promise.all(items.map((item) => imageLoaded(item.image))).then((loaded) => {
      if (loaded.some((success) => !success)) {
        showFallback(new Error("One or more archive images could not be loaded."));
        return;
      }

      startCarousel();
    });
  }

  if ("IntersectionObserver" in window) {
    const imageObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      imageObserver.disconnect();
      loadCarouselImages();
    }, { rootMargin: "200px 0px" });
    imageObserver.observe(root);
  } else {
    loadCarouselImages();
  }

  function startCarousel() {
    const THREE = window.THREE;
    let renderer;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch (error) {
      showFallback(error);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0xfaf9f6, 1);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xfaf9f6);
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
    camera.position.z = 10;

    const renderTarget = new THREE.WebGLRenderTarget(1, 1, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      depthBuffer: false,
      stencilBuffer: false,
    });

    const lensUniforms = {
      uScene: { value: renderTarget.texture },
      uAspect: { value: 1 },
      uTime: { value: 0 },
      uStrength: { value: 1 },
    };

    const lensMaterial = new THREE.ShaderMaterial({
      uniforms: lensUniforms,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: `
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D uScene;
        uniform float uAspect;
        uniform float uTime;
        uniform float uStrength;

        void main() {
          vec2 uv = vUv;
          vec2 p = uv - vec2(0.5);
          p.x *= uAspect;
          float lensWidth = min(0.56, uAspect * 0.46);
          vec2 ellipse = vec2(p.x / lensWidth, p.y / 0.92);
          float distanceFromCenter = length(ellipse);
          float inside = 1.0 - smoothstep(0.985, 1.02, distanceFromCenter);
          float edge = smoothstep(0.48, 0.98, distanceFromCenter);
          float bulge = pow(max(0.0, 1.0 - distanceFromCenter), 2.0);
          vec2 direction = normalize(p + vec2(0.00001));
          vec2 refractedUv = uv - p * 0.15 * bulge;
          vec2 dispersion = direction * (0.0045 * edge * uStrength);

          vec3 refracted = vec3(
            texture2D(uScene, refractedUv + dispersion).r,
            texture2D(uScene, refractedUv).g,
            texture2D(uScene, refractedUv - dispersion).b
          );
          vec3 base = texture2D(uScene, uv).rgb;
          vec3 color = mix(base, refracted, inside * uStrength);

          float angle = atan(p.y, p.x);
          float spectrum = 0.5 + 0.5 * sin(angle * 1.7 + 1.2 + uTime * 0.1);
          vec3 rimColor = mix(vec3(0.02, 0.58, 1.0), vec3(1.0, 0.24, 0.36), spectrum);
          float rim = exp(-pow((distanceFromCenter - 0.985) / 0.018, 2.0));
          float innerRim = exp(-pow((distanceFromCenter - 0.95) / 0.035, 2.0));
          float whiteEdge = exp(-pow((distanceFromCenter - 0.998) / 0.005, 2.0));
          float highlight = pow(max(0.0, dot(direction, normalize(vec2(-0.55, 0.84)))), 14.0);

          color += rimColor * rim * inside * uStrength * 0.9;
          color += vec3(0.08, 0.56, 1.0) * innerRim * inside * uStrength * 0.2;
          color += vec3(1.0) * whiteEdge * inside * uStrength * 0.85;
          color += vec3(1.0) * highlight * inside * uStrength * 0.14;
          gl_FragColor = vec4(color, 1.0);
        }
      `,
      depthTest: false,
      depthWrite: false,
    });

    const lensScene = new THREE.Scene();
    const lensCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    lensScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lensMaterial));

    let textures;
    try {
      textures = items.map((item) => {
        const textureCanvas = document.createElement("canvas");
        textureCanvas.width = 768;
        textureCanvas.height = 1024;
        const context = textureCanvas.getContext("2d");
        if (!context) throw new Error("Could not prepare an archive image for WebGL.");

        const sourceAspect = item.image.naturalWidth / item.image.naturalHeight;
        const targetAspect = textureCanvas.width / textureCanvas.height;
        let sourceX = 0;
        let sourceY = 0;
        let sourceWidth = item.image.naturalWidth;
        let sourceHeight = item.image.naturalHeight;
        if (sourceAspect > targetAspect) {
          sourceWidth = sourceHeight * targetAspect;
          sourceX = (item.image.naturalWidth - sourceWidth) / 2;
        } else {
          sourceHeight = sourceWidth / targetAspect;
          sourceY = (item.image.naturalHeight - sourceHeight) / 2;
        }
        context.drawImage(
          item.image,
          sourceX,
          sourceY,
          sourceWidth,
          sourceHeight,
          0,
          0,
          textureCanvas.width,
          textureCanvas.height,
        );

        const texture = new THREE.CanvasTexture(textureCanvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = false;
        return texture;
      });
    } catch (error) {
      renderer.dispose();
      showFallback(error);
      return;
    }

    const geometry = new THREE.PlaneGeometry(1, 1);
    const panels = [];
    for (let cycle = 0; cycle < 5; cycle += 1) {
      items.forEach((item, index) => {
        const texture = textures[index];
        const material = new THREE.MeshBasicMaterial({
          map: texture,
          transparent: true,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(geometry, material);
        scene.add(mesh);
        panels.push({ mesh, material, index, globalIndex: cycle * items.length + index });
      });
    }

    const dots = items.map((item, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", `Go to ${item.title}`);
      dot.addEventListener("click", () => goToIndex(index));
      dotsContainer.appendChild(dot);
      return dot;
    });

    let width = 1;
    let height = 1;
    let panelWidth = 1;
    let panelHeight = 1;
    let step = 1;
    let loopWidth = 1;
    let scroll = 0;
    let target = 0;
    let activeIndex = -1;
    let focused = false;
    let dragging = false;
    let dragStartX = 0;
    let dragLastX = 0;
    let dragVelocity = 0;
    let dragMoveTime = 0;
    let dragDistance = 0;
    let suppressClick = false;
    let snapTimer = 0;
    let lensStrength = 1;
    const reduceMotion = prefersReducedMotion;
    let introStartedAt = 0;

    function modulo(value, length) {
      return ((value % length) + length) % length;
    }

    function currentGlobalIndex() {
      return Math.round(scroll / step);
    }

    function updateCaption(index) {
      if (index === activeIndex) return;
      activeIndex = index;
      const item = items[index];
      captionMeta.textContent = item.category;
      captionTitle.textContent = item.title;
      captionLink.href = item.href;
      focusMeta.textContent = item.category;
      focusTitle.textContent = item.title;
      focusLink.href = item.href;
      status.textContent = `${item.title}, collection ${index + 1} of ${items.length}`;
      canvas.setAttribute("aria-label", `${item.title}. Use the arrow keys to browse collections or press Enter to focus this collection.`);
      dots.forEach((dot, dotIndex) => {
        if (dotIndex === index) {
          dot.setAttribute("aria-current", "true");
        } else {
          dot.removeAttribute("aria-current");
        }
      });
    }

    function rebaseLoop() {
      while (target < loopWidth * 1.5) {
        target += loopWidth;
        scroll += loopWidth;
      }
      while (target > loopWidth * 2.5) {
        target -= loopWidth;
        scroll -= loopWidth;
      }
    }

    function goToIndex(index) {
      const center = Math.round(target / step);
      const localCenter = modulo(center, items.length);
      let difference = index - localCenter;
      if (difference > items.length / 2) difference -= items.length;
      if (difference < -items.length / 2) difference += items.length;
      target = (center + difference) * step;
      rebaseLoop();
      updateCaption(modulo(Math.round(target / step), items.length));
    }

    function setFocused(value) {
      focused = value;
      root.classList.toggle("is-focused", focused);
      focusPanel.hidden = !focused;
      if (focused) {
        updateCaption(modulo(currentGlobalIndex(), items.length));
        closeButton.focus();
      }
    }

    function resize() {
      const nextWidth = Math.max(1, stage.clientWidth);
      const nextHeight = Math.max(1, stage.clientHeight);
      if (nextWidth === width && nextHeight === height) return;

      const previousIndex = step > 1 ? modulo(Math.round(target / step), items.length) : 0;
      width = nextWidth;
      height = nextHeight;
      panelHeight = Math.min(450, height * 0.76);
      panelWidth = panelHeight * 0.75;
      step = panelWidth + 14;
      loopWidth = step * items.length;
      scroll = target = loopWidth * 2 + previousIndex * step;

      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      renderTarget.setSize(Math.round(width * pixelRatio), Math.round(height * pixelRatio));
      camera.left = -width / 2;
      camera.right = width / 2;
      camera.top = height / 2;
      camera.bottom = -height / 2;
      camera.updateProjectionMatrix();
      lensUniforms.uAspect.value = width / height;
      panels.forEach(({ mesh }) => mesh.scale.set(panelWidth, panelHeight, 1));
    }

    let animationFrame = 0;
    let isVisible = !("IntersectionObserver" in window);

    function render(time) {
      animationFrame = 0;
      if (document.hidden || !isVisible) return;
      if (!introStartedAt) introStartedAt = time;
      resize();
      if (!dragging) {
        const difference = target - scroll;
        scroll = Math.abs(difference) < 0.12 || reduceMotion
          ? target
          : scroll + difference * 0.11;
      }

      const center = currentGlobalIndex();
      const active = modulo(center, items.length);
      updateCaption(active);
      const lensTarget = focused ? 0 : 1;
      lensStrength += (lensTarget - lensStrength) * (reduceMotion ? 1 : 0.08);
      lensUniforms.uStrength.value = lensStrength;
      lensUniforms.uTime.value = reduceMotion ? 0 : time * 0.001;

      panels.forEach(({ mesh, material, globalIndex }) => {
        const distance = globalIndex - center;
        const absoluteDistance = Math.abs(distance);
        const isCentered = distance === 0;
        const staggeredTime = time - introStartedAt - Math.min(absoluteDistance, 4) * 65;
        const progress = reduceMotion
          ? 1
          : Math.max(0, Math.min(1, staggeredTime / 750));
        const entryEase = 1 - Math.pow(1 - progress, 3);
        const entryHeight = 72 + (panelHeight - 72) * entryEase;
        const scale = focused && isCentered ? 1.18 : 1;
        const opacity = focused && !isCentered
          ? Math.max(0.04, 0.34 - absoluteDistance * 0.08)
          : 1;
        const entryOffset = -height * 0.9 * (1 - entryEase);
        const focusOffset = focused && !isCentered ? -height * 1.1 : 0;
        const y = entryOffset + focusOffset;
        mesh.position.set(globalIndex * step - scroll, y, isCentered ? 1 : 0);
        mesh.scale.set(entryHeight * 0.75 * scale, entryHeight * scale, 1);
        material.opacity = opacity;
      });

      renderer.setRenderTarget(renderTarget);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(lensScene, lensCamera);
      animationFrame = requestAnimationFrame(render);
    }

    function requestRender() {
      if (!animationFrame && !document.hidden && isVisible) {
        animationFrame = requestAnimationFrame(render);
      }
    }

    previousButton.addEventListener("click", () => {
      if (focused) setFocused(false);
      target -= step;
      rebaseLoop();
      updateCaption(modulo(Math.round(target / step), items.length));
    });

    nextButton.addEventListener("click", () => {
      if (focused) setFocused(false);
      target += step;
      rebaseLoop();
      updateCaption(modulo(Math.round(target / step), items.length));
    });

    closeButton.addEventListener("click", () => {
      setFocused(false);
      canvas.focus();
    });

    canvas.addEventListener("pointerdown", (event) => {
      if (focused || event.button > 0) return;
      dragging = true;
      dragStartX = dragLastX = event.clientX;
      dragMoveTime = performance.now();
      dragVelocity = 0;
      dragDistance = 0;
      canvas.setPointerCapture(event.pointerId);
      canvas.classList.add("is-dragging");
    });

    canvas.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      const difference = event.clientX - dragLastX;
      const now = performance.now();
      const elapsed = Math.max(1, now - dragMoveTime);
      dragVelocity = dragVelocity * 0.6 + (-difference / elapsed) * 16 * 0.4;
      dragMoveTime = now;
      dragLastX = event.clientX;
      dragDistance += Math.abs(difference);
      target -= difference;
      scroll = target;
      rebaseLoop();
    });

    function endDrag(event) {
      if (!dragging) return;
      dragging = false;
      canvas.classList.remove("is-dragging");
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      target += Math.max(-step * 0.9, Math.min(step * 0.9, dragVelocity * 3));
      target = Math.round(target / step) * step;
      rebaseLoop();
      if (Math.abs(dragLastX - dragStartX) > 6 || dragDistance > 6) {
        suppressClick = true;
        window.setTimeout(() => { suppressClick = false; }, 120);
      }
    }

    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    canvas.addEventListener("click", (event) => {
      if (suppressClick) return;
      if (focused) {
        setFocused(false);
        return;
      }
      const bounds = canvas.getBoundingClientRect();
      const pointX = event.clientX - bounds.left - width / 2;
      const clickedGlobal = Math.round((scroll + pointX) / step);
      if (clickedGlobal === currentGlobalIndex()) {
        setFocused(true);
      } else {
        target = clickedGlobal * step;
        rebaseLoop();
      }
    });

    canvas.addEventListener("wheel", (event) => {
      event.preventDefault();
      if (focused) return;
      target += (event.deltaY || event.deltaX) * 1.15;
      rebaseLoop();
      window.clearTimeout(snapTimer);
      snapTimer = window.setTimeout(() => {
        target = Math.round(target / step) * step;
        rebaseLoop();
      }, 120);
    }, { passive: false });

    canvas.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        target += step;
        rebaseLoop();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        target -= step;
        rebaseLoop();
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setFocused(!focused);
      } else if (event.key === "Escape" && focused) {
        event.preventDefault();
        setFocused(false);
      }
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && focused) setFocused(false);
    });

    resize();
    updateCaption(modulo(Math.round(target / step), items.length));
    root.classList.add("is-webgl-ready");
    if ("IntersectionObserver" in window) {
      const visibilityObserver = new IntersectionObserver(([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          requestRender();
        } else if (animationFrame) {
          cancelAnimationFrame(animationFrame);
          animationFrame = 0;
        }
      });
      visibilityObserver.observe(root);
    }
    document.addEventListener("visibilitychange", requestRender);
    requestRender();
  }
})();
