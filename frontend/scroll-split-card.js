(function () {
  "use strict";

  const hero = document.querySelector("[data-home-split-transition]");
  if (!hero) return;

  const track = hero.querySelector("[data-home-split-track]");
  const panelsRoot = hero.querySelector("[data-home-split-panels]");
  const panels = Array.from(hero.querySelectorAll("[data-home-split-panel]"));
  const wordmark = hero.querySelector(".text-hover-effect-container");
  const hint = hero.querySelector(".home-split-transition__hint");
  if (!track || !panelsRoot || panels.length === 0) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const count = panels.length;
  const scrollScreensPerPanel = 1;
  let animationFrame = 0;

  hero.classList.add("home-split-transition--enhanced");
  panelsRoot.hidden = false;

  function clamp(value) {
    return Math.max(0, Math.min(1, value));
  }

  function setTrackHeight() {
    track.style.height = `${(1 + count * scrollScreensPerPanel) * window.innerHeight}px`;
  }

  function getScrollProgress() {
    const bounds = track.getBoundingClientRect();
    const scrollRange = Math.max(1, bounds.height - window.innerHeight);
    return clamp(-bounds.top / scrollRange);
  }

  function renderPanels() {
    animationFrame = 0;
    const progress = getScrollProgress();

    panels.forEach((panel, index) => {
      const panelProgress = clamp((progress - index / count) * count);
      const backIsVisible = panelProgress >= 0.7;
      const back = panel.querySelector(".home-split-transition__back");
      const link = back?.querySelector("a");

      panel.style.transform = `rotateY(${panelProgress * 180}deg)`;
      panel.style.pointerEvents = backIsVisible ? "auto" : "none";
      panel.dataset.progress = panelProgress.toFixed(2);
      if (back) {
        if (!backIsVisible && back.contains(document.activeElement)) {
          document.activeElement.blur();
        }
        back.setAttribute("aria-hidden", String(!backIsVisible));
      }
      if (link) {
        link.tabIndex = backIsVisible ? 0 : -1;
      }
    });

    if (hint) {
      const hintIsVisible = progress < 0.16;
      if (!hintIsVisible && document.activeElement === hint) {
        hint.blur();
      }
      hint.style.opacity = String(clamp(1 - progress * 5));
      hint.style.pointerEvents = hintIsVisible ? "auto" : "none";
      hint.tabIndex = hintIsVisible ? 0 : -1;
      hint.setAttribute("aria-hidden", String(!hintIsVisible));
    }

    if (wordmark) {
      wordmark.style.opacity = String(clamp(1 - progress * 10));
      wordmark.style.pointerEvents = progress < 0.02 ? "auto" : "none";
    }

    hero.dataset.scrollProgress = progress.toFixed(3);
  }

  function scheduleRender() {
    if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(renderPanels);
    }
  }

  setTrackHeight();
  scheduleRender();
  window.addEventListener("scroll", scheduleRender, { passive: true });
  window.addEventListener("resize", () => {
    setTrackHeight();
    scheduleRender();
  }, { passive: true });
})();
