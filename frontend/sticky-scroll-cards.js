(function () {
  "use strict";

  const section = document.querySelector("[data-sticky-scroll-cards]");
  if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const track = section.querySelector("[data-sticky-scroll-track]");
  const cards = Array.from(section.querySelectorAll("[data-sticky-scroll-card]"));
  if (!track || cards.length === 0) return;

  let animationFrame = 0;

  function clamp(value) {
    return Math.max(0, Math.min(1, value));
  }

  function render() {
    animationFrame = 0;
    const bounds = track.getBoundingClientRect();
    const start = window.scrollY + bounds.top;
    const range = Math.max(1, track.offsetHeight - window.innerHeight);
    const progress = clamp((window.scrollY - start) / range);

    cards.forEach((card, index) => {
      const cardProgress = clamp((progress - index / cards.length) * cards.length);
      const scale = 0.96 + cardProgress * 0.04;
      card.style.setProperty("--archive-card-scale", scale.toFixed(3));
      card.dataset.progress = cardProgress.toFixed(3);
    });

    section.dataset.scrollProgress = progress.toFixed(3);
  }

  function scheduleRender() {
    if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(render);
    }
  }

  scheduleRender();
  window.addEventListener("scroll", scheduleRender, { passive: true });
  window.addEventListener("resize", scheduleRender, { passive: true });
})();
