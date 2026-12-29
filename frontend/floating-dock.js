(function () {
  "use strict";

  const links = [
    { title: "Home", href: "index.html" },
    { title: "Work", href: "work.html" },
    { title: "Videos", href: "videos.html" },
    { title: "Contact", href: "contact.html" }
  ];

  function initFloatingDock() {
    if (document.querySelector(".floating-dock")) return;

    const dock = document.createElement("nav");
    dock.className = "floating-dock";
    dock.setAttribute("aria-label", "Main navigation");

    const pageName = window.location.pathname.split("/").pop() || "index.html";
    const hash = window.location.hash;

    links.forEach((link) => {
      const item = document.createElement("a");
      item.className = "floating-dock-link";
      item.href = link.href;
      item.textContent = link.title;

      const targetPage = link.href.split("#")[0];
      const targetHash = link.href.includes("#") ? `#${link.href.split("#")[1]}` : "";
      const isCurrentPage = targetPage === pageName;
      const isCurrentSection = targetHash && hash === targetHash;
      if ((isCurrentPage && (!targetHash || isCurrentSection)) || (targetPage === "" && pageName === "index.html")) {
        item.classList.add("is-active");
        item.setAttribute("aria-current", "page");
      }

      dock.appendChild(item);
    });

    document.body.appendChild(dock);

    const items = Array.from(dock.querySelectorAll(".floating-dock-link"));
    dock.addEventListener("mousemove", (event) => {
      items.forEach((item) => {
        const bounds = item.getBoundingClientRect();
        const center = bounds.left + bounds.width / 2;
        const distance = Math.abs(event.clientX - center);
        const scale = Math.max(1, 1.18 - Math.min(distance, 150) / 750);
        item.style.setProperty("--dock-scale", scale.toFixed(3));
      });
    });

    dock.addEventListener("mouseleave", () => {
      items.forEach((item) => item.style.setProperty("--dock-scale", "1"));
    });
  }

  function parseRgb(color) {
    if (!color) return null;
    const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!match) return null;
    const a = match[4] === undefined ? 1 : parseFloat(match[4]);
    if (a < 0.15) return null;
    return [Number(match[1]), Number(match[2]), Number(match[3])];
  }

  function isDarkBackgroundAt(x, y) {
    const stack = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [];
    for (const el of stack) {
      if (
        el.closest(".site-header") ||
        el.closest(".floating-dock") ||
        el.closest(".mobile-menu") ||
        el.classList.contains("site-loader-bar")
      ) {
        continue;
      }
      const rgb = parseRgb(window.getComputedStyle(el).backgroundColor);
      if (rgb) {
        const luminance = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
        return luminance < 0.5;
      }
    }
    return document.body.classList.contains("work-page") || document.body.classList.contains("contact-page");
  }

  function initLogoContrastSync() {
    const logo = document.querySelector(".site-header .brand-top-logo");
    const toggle = document.querySelector(".site-header .menu-toggle");
    if (!logo && !toggle) return;

    let ticking = false;
    function updateContrast() {
      ticking = false;
      const sampleEl = logo || toggle;
      const rect = sampleEl.getBoundingClientRect();
      const x = Math.max(4, Math.min(window.innerWidth - 4, rect.left + rect.width * 0.5));
      const y = Math.max(4, Math.min(window.innerHeight - 4, rect.top + rect.height * 0.5));
      const dark = isDarkBackgroundAt(x, y);

      if (logo) {
        logo.classList.toggle("is-on-dark", dark);
        logo.classList.toggle("is-on-light", !dark);
      }
      if (toggle) {
        toggle.classList.toggle("is-on-dark", dark);
        toggle.classList.toggle("is-on-light", !dark);
      }
    }

    function schedule() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateContrast);
    }

    updateContrast();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      initFloatingDock();
      initLogoContrastSync();
    });
  } else {
    initFloatingDock();
    initLogoContrastSync();
  }
})();
