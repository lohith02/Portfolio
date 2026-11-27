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

  const configuredSpread = Number.parseFloat(root.dataset.spread || "150");
  const defaultIndex = Number.parseInt(root.dataset.defaultActiveIndex || "0", 10);
  const lift = Number.parseFloat(root.dataset.lift || "40");
  let activeIndex = Number.isInteger(defaultIndex) ? Math.min(Math.max(defaultIndex, 0), cards.length - 1) : 0;

  root.style.setProperty("--orbit-lift", `${Number.isFinite(lift) ? lift : 40}px`);

  function render() {
    const stageWidth = stage.getBoundingClientRect().width;
    const cardWidth = cards[0].getBoundingClientRect().width;
    const availableHalfWidth = Math.max(0, (stageWidth - cardWidth) / 2);
    const cardsToLeft = activeIndex;
    const cardsToRight = cards.length - activeIndex - 1;
    const leftSpreadLimit = cardsToLeft ? availableHalfWidth / cardsToLeft : Number.POSITIVE_INFINITY;
    const rightSpreadLimit = cardsToRight ? availableHalfWidth / cardsToRight : Number.POSITIVE_INFINITY;
    const spread = Math.max(0, Math.min(configuredSpread, leftSpreadLimit, rightSpreadLimit));

    cards.forEach((card, index) => {
      const offset = index - activeIndex;
      const distance = Math.abs(offset);
      const isActive = index === activeIndex;
      card.style.setProperty("--orbit-x", `${offset * spread}px`);
      card.style.setProperty("--orbit-y", `${distance * 8}px`);
      card.style.setProperty("--orbit-angle", `${offset * 8}deg`);
      card.style.setProperty("--orbit-scale", `${Math.max(0.82, 1 - distance * 0.055)}`);
      card.style.zIndex = String(cards.length - distance);
      card.classList.toggle("is-active", isActive);
      card.setAttribute("aria-pressed", String(isActive));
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
    activeIndex = (index + cards.length) % cards.length;
    render();
  }

  stage.addEventListener("click", (event) => {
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
  window.addEventListener("resize", () => {
    if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(() => {
      resizeFrame = 0;
      render();
    });
  }, { passive: true });

  render();
})();
