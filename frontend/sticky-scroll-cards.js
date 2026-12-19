(function () {
  "use strict";

  const section = document.querySelector("[data-sticky-scroll-cards]");
  if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const track = section.querySelector("[data-sticky-scroll-track]");
  const cards = Array.from(section.querySelectorAll("[data-sticky-scroll-card]"));
  if (!track || cards.length === 0) return;

  let animationFrame = 0;
  let trackTop = 0;
  let trackRange = 1;
  const currentScales = cards.map(() => 1);
  const targetScales = cards.map(() => 1);

  function clamp(value) {
    return Math.max(0, Math.min(1, value));
  }

  function measure() {
    const bounds = track.getBoundingClientRect();
    trackTop = window.scrollY + bounds.top;
    trackRange = Math.max(1, track.offsetHeight - window.innerHeight);
  }

  function updateTargets() {
    const progress = clamp((window.scrollY - trackTop) / trackRange);
    for (let i = 0; i < cards.length; i++) {
      const cardProgress = clamp((progress - i / cards.length) * cards.length);
      targetScales[i] = 0.96 + cardProgress * 0.04;
    }
  }

  function render() {
    animationFrame = 0;
    updateTargets();

    let needsNextFrame = false;
    for (let i = 0; i < cards.length; i++) {
      const diff = targetScales[i] - currentScales[i];
      if (Math.abs(diff) > 0.0001) {
        currentScales[i] += diff * 0.2;
        needsNextFrame = true;
      } else {
        currentScales[i] = targetScales[i];
      }
      cards[i].style.setProperty("--archive-card-scale", currentScales[i].toFixed(5));
    }

    if (needsNextFrame) {
      animationFrame = window.requestAnimationFrame(render);
    }
  }

  function scheduleRender() {
    if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(render);
    }
  }

  function onResize() {
    measure();
    scheduleRender();
  }

  measure();
  updateTargets();
  for (let i = 0; i < cards.length; i++) {
    currentScales[i] = targetScales[i];
    cards[i].style.setProperty("--archive-card-scale", currentScales[i].toFixed(5));
  }

  window.addEventListener("scroll", scheduleRender, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });
  window.addEventListener("load", onResize, { once: true });
})();
