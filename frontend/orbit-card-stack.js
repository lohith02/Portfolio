(() => {
  const root = document.querySelector("[data-orbit-card-stack]");
  if (!root) return;

  const stage = root.querySelector("[data-orbit-stage]");
  const cards = Array.from(root.querySelectorAll("[data-orbit-card]"));
  const activeTitle = root.querySelector("[data-orbit-active-title]");
  const activeRole = root.querySelector("[data-orbit-active-role]");
  const activeDescription = root.querySelector("[data-orbit-active-description]");
  const activeLink = root.querySelector("[data-orbit-active-link]");

  if (!stage || cards.length === 0) return;

  const count = cards.length;
  const defaultIndex = Number.parseInt(root.dataset.defaultActiveIndex || "0", 10);
  let activeIndex = Number.isInteger(defaultIndex)
    ? Math.min(Math.max(defaultIndex, 0), count - 1)
    : 0;

  // Build VideoCarousel-style prev/next arrows and floating white pill dots
  const prevBtn = document.createElement("button");
  prevBtn.type = "button";
  prevBtn.className = "orbit-carousel__arrow orbit-carousel__arrow--prev";
  prevBtn.setAttribute("aria-label", "Previous archived work");
  prevBtn.innerHTML =
    '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const nextBtn = document.createElement("button");
  nextBtn.type = "button";
  nextBtn.className = "orbit-carousel__arrow orbit-carousel__arrow--next";
  nextBtn.setAttribute("aria-label", "Next archived work");
  nextBtn.innerHTML =
    '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const dotsWrap = document.createElement("div");
  dotsWrap.className = "orbit-carousel__dots-wrap";
  const dotsPill = document.createElement("div");
  dotsPill.className = "orbit-carousel__dots-pill";
  dotsPill.setAttribute("role", "tablist");
  dotsPill.setAttribute("aria-label", "Archived works navigation");

  const dots = cards.map((card, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "orbit-carousel__dot";
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `View ${card.dataset.name || `folder ${i + 1}`}`);
    dot.addEventListener("pointerdown", (e) => e.stopPropagation());
    dot.addEventListener("pointerup", (e) => e.stopPropagation());
    dot.addEventListener("click", (e) => {
      e.stopPropagation();
      activate(i);
    });
    dotsPill.appendChild(dot);
    return dot;
  });

  dotsWrap.appendChild(dotsPill);
  stage.appendChild(prevBtn);
  stage.appendChild(nextBtn);
  stage.appendChild(dotsWrap);

  prevBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
  prevBtn.addEventListener("pointerup", (e) => e.stopPropagation());
  prevBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    activate(activeIndex - 1);
  });

  nextBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
  nextBtn.addEventListener("pointerup", (e) => e.stopPropagation());
  nextBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    activate(activeIndex + 1);
  });

  function render() {
    const stageWidth = stage.getBoundingClientRect().width;
    const cardWidth = cards[0].getBoundingClientRect().width || 300;
    const spacing = Math.min(220, Math.max(115, (stageWidth - cardWidth) * 0.34));
    const depth = 260;
    const half = Math.floor(count / 2);

    cards.forEach((card, index) => {
      let rel = index - activeIndex;
      if (count > 2) {
        if (rel > half) rel -= count;
        if (rel < -half) rel += count;
      }

      const abs = Math.abs(rel);
      const isActive = rel === 0;
      const translateX = rel * spacing;
      const translateZ = -abs * depth * 0.35;
      const rotateY = rel * -18;
      const scale = isActive ? 1 : 0.92;
      const blur = isActive ? 0 : Math.min(8, abs * 4.5);
      const opacity = abs > 2 ? 0 : isActive ? 1 : Math.max(0.55, 1 - abs * 0.22);

      card.style.setProperty("--orbit-x", `${translateX.toFixed(1)}px`);
      card.style.setProperty("--orbit-z", `${translateZ.toFixed(1)}px`);
      card.style.setProperty("--orbit-ry", `${rotateY.toFixed(1)}deg`);
      card.style.setProperty("--orbit-scale", `${scale}`);
      card.style.setProperty("--orbit-blur", `${blur}px`);
      card.style.setProperty("--orbit-opacity", `${opacity}`);
      card.style.zIndex = String(100 - abs);
      card.classList.toggle("is-active", isActive);
      card.setAttribute("aria-pressed", String(isActive));
    });

    dots.forEach((dot, i) => {
      const isOn = i === activeIndex;
      dot.classList.toggle("is-active", isOn);
      dot.setAttribute("aria-selected", String(isOn));
    });

    const activeCard = cards[activeIndex];
    if (activeTitle) activeTitle.textContent = activeCard.dataset.name || "";
    if (activeRole) {
      activeRole.textContent = activeCard.dataset.role || "";
      activeRole.style.color = getComputedStyle(activeCard).getPropertyValue("--orbit-accent").trim();
    }
    if (activeDescription) activeDescription.textContent = activeCard.dataset.description || "";
    if (activeLink) activeLink.href = activeCard.dataset.href || "work.html";
  }

  function activate(index) {
    activeIndex = ((index % count) + count) % count;
    render();
  }

  // Pointer drag / swipe support
  let dragStart = null;
  let dragged = false;

  stage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragStart = { x: e.clientX, active: activeIndex };
    dragged = false;
    stage.classList.add("is-dragging");
  });

  stage.addEventListener("pointerup", (e) => {
    stage.classList.remove("is-dragging");
    if (!dragStart) return;
    const dx = e.clientX - dragStart.x;
    const startActive = dragStart.active;
    dragStart = null;
    if (Math.abs(dx) >= 28) {
      dragged = true;
      activate(dx < 0 ? startActive + 1 : startActive - 1);
      window.setTimeout(() => {
        dragged = false;
      }, 60);
    }
  });

  stage.addEventListener("pointercancel", () => {
    dragStart = null;
    stage.classList.remove("is-dragging");
  });

  // Trackpad / horizontal wheel support
  let lastWheel = 0;
  stage.addEventListener(
    "wheel",
    (e) => {
      const now = Date.now();
      if (now - lastWheel < 320) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 22) {
        lastWheel = now;
        activate(e.deltaX > 0 ? activeIndex + 1 : activeIndex - 1);
      }
    },
    { passive: true },
  );

  stage.addEventListener("click", (event) => {
    if (dragged) return;
    const card = event.target.closest("[data-orbit-card]");
    if (!card || !stage.contains(card)) return;
    const openCta = event.target.closest("[data-orbit-open]");
    const clickedIndex = cards.indexOf(card);
    if ((openCta || clickedIndex === activeIndex) && card.dataset.href) {
      window.location.href = card.dataset.href;
      return;
    }
    activate(clickedIndex);
  });

  stage.addEventListener("keydown", (event) => {
    if (!event.target.matches("[data-orbit-card]")) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();
    const nextIndex = activeIndex + (event.key === "ArrowRight" ? 1 : -1);
    activate(nextIndex);
    cards[activeIndex].focus({ preventScroll: true });
  });

  let resizeFrame = 0;
  window.addEventListener(
    "resize",
    () => {
      if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
      resizeFrame = window.requestAnimationFrame(() => {
        resizeFrame = 0;
        render();
      });
    },
    { passive: true },
  );

  render();
})();
