(function () {
  "use strict";

  const stack = document.querySelector("[data-case-study-flip-stack]");
  if (!stack) return;

  const track = stack.querySelector("[data-case-study-track]");
  const cards = Array.from(stack.querySelectorAll("[data-case-study-card]"));
  if (!track || cards.length === 0) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) {
    stack.classList.add("case-study-flip-stack--reduced-motion");
    track.style.height = "auto";
    return;
  }

  const count = cards.length;
  const segment = 1 / count;
  let visibleProgress = 0;
  let animationFrame = 0;

  track.style.height = `${(count + 1) * 100}vh`;
  cards.forEach((card, index) => {
    card.style.zIndex = String(count - index);
    card.dataset.caseStudyIndex = String(index);
  });

  function clamp(value) {
    return Math.max(0, Math.min(1, value));
  }

  function getScrollProgress() {
    const bounds = track.getBoundingClientRect();
    const scrollRange = Math.max(1, bounds.height - window.innerHeight);
    return clamp(-bounds.top / scrollRange);
  }

  function renderCards() {
    animationFrame = 0;
    visibleProgress = getScrollProgress();
    const activeIndex = visibleProgress >= 1
      ? count
      : Math.min(count - 1, Math.floor(visibleProgress / segment));
    const segmentProgress = activeIndex === count
      ? 1
      : clamp((visibleProgress - activeIndex * segment) / segment);

    cards.forEach((card, index) => {
      const isActive = index === activeIndex;
      const isIncoming = index === activeIndex + 1;
      const visible = activeIndex < count && (isActive || isIncoming);
      const offset = isActive
        ? -118 * segmentProgress
        : isIncoming
          ? 118 * (1 - segmentProgress)
          : index < activeIndex
            ? -118
            : 118;
      const rotateX = isActive ? 22 * segmentProgress : 0;
      const content = card.querySelector(".case-study-flip-stack__card-content");

      card.style.visibility = visible ? "visible" : "hidden";
      card.style.pointerEvents = visible ? "auto" : "none";
      if (visible) {
        card.removeAttribute("aria-hidden");
        card.tabIndex = 0;
      } else {
        card.setAttribute("aria-hidden", "true");
        card.tabIndex = -1;
      }
      card.style.transform = `translate3d(0, ${offset}%, 0) rotateX(${rotateX}deg)`;
      if (content) {
        content.style.transform = "none";
      }
    });

    stack.dataset.scrollProgress = visibleProgress.toFixed(3);
  }

  function scheduleRender() {
    if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(renderCards);
    }
  }

  window.addEventListener("scroll", scheduleRender, { passive: true });
  window.addEventListener("resize", scheduleRender, { passive: true });
  scheduleRender();
})();
