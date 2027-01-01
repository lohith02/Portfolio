(() => {
  const root = document.querySelector("[data-glyph-portal]");
  if (!root) return;

  const track = root.querySelector("[data-gp-track]");
  const pin = root.querySelector("[data-gp-pin]");
  const art = root.querySelector("[data-gp-art]");
  const maskFill = root.querySelector("[data-gp-mask-fill]");
  const coverFill = root.querySelector("[data-gp-cover-fill]");
  const wordTransform = root.querySelector("[data-gp-word-transform]");
  const glyph = root.querySelector("[data-gp-glyph]");
  const maskLetters = Array.from(root.querySelectorAll("[data-gp-mask-letter]"));
  const word = root.querySelector("[data-gp-word-interaction]");
  const hitLetters = Array.from(root.querySelectorAll("[data-gp-hit-letter]"));
  const intro = root.querySelector("[data-gp-intro]");
  const reveal = root.querySelector("[data-gp-reveal]");
  const revealLink = reveal?.querySelector("a");

  if (
    !track ||
    !pin ||
    !art ||
    !maskFill ||
    !coverFill ||
    !wordTransform ||
    !glyph ||
    !word ||
    !intro ||
    !reveal ||
    maskLetters.length === 0 ||
    hitLetters.length !== maskLetters.length
  ) return;

  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const smooth = (from, to, value) => {
    const t = clamp((value - from) / (to - from));
    return t * t * (3 - 2 * t);
  };
  const configuredLength = Number.parseFloat(root.dataset.scrollLength || "2.4");
  const scrollLength = clamp(Number.isFinite(configuredLength) ? configuredLength : 2.4, 1, 8);
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const characters = hitLetters.map((letter) => letter.textContent || "");
  let focusIndex = Math.min(2, characters.length - 1);
  let width = 0;
  let height = 0;
  let fontSize = 0;
  let endScale = 1;
  let letterCenters = [];
  let animationFrame = 0;
  let resizeFrame = 0;

  function setFocus(index) {
    const nextIndex = (index + characters.length) % characters.length;
    if (focusIndex === nextIndex) return;
    focusIndex = nextIndex;
  }

  function layout() {
    const bounds = pin.getBoundingClientRect();
    width = pin.clientWidth;
    height = pin.clientHeight;
    if (!width || !height) return;

    art.setAttribute("viewBox", `0 0 ${width} ${height}`);
    for (const rect of [maskFill, coverFill]) {
      rect.setAttribute("width", String(width));
      rect.setAttribute("height", String(height));
    }

    const isMobile = width <= 767;
    fontSize = isMobile
      ? Math.min(width * 0.132, height * 0.22)
      : Math.min(width * 0.2, height * 0.32);
    glyph.setAttribute("x", String(width / 2));
    glyph.setAttribute("y", String(height / 2 + fontSize * 0.35));
    glyph.setAttribute("font-size", String(fontSize));
    word.style.setProperty("--gp-word-size", `${fontSize}px`);

    letterCenters = maskLetters.map((letter) => {
      const box = letter.getBBox();
      return { x: box.x + box.width / 2, y: box.y + box.height / 2, width: box.width, height: box.height };
    });

    const focus = letterCenters[focusIndex];
    if (focus?.width && focus?.height) {
      endScale = Math.min(
        40,
        Math.max(width / (focus.width * 1.25), height / (focus.height * 1.25))
      );
    }

    track.style.height = `${height * (motion.matches ? 1 : 1 + scrollLength)}px`;
    render();
  }

  function getProgress() {
    if (motion.matches) return 0;
    const bounds = track.getBoundingClientRect();
    const scrollRange = Math.max(1, track.offsetHeight - pin.clientHeight);
    return clamp(-bounds.top / scrollRange);
  }

  function render() {
    animationFrame = 0;
    if (!width || !height) return;

    const progress = getProgress();
    const zoom = smooth(0, 0.78, progress);
    const scale = Math.exp(Math.log(Math.max(1, endScale)) * zoom);
    const focus = letterCenters[focusIndex];
    const focusBlend = smooth(0, 0.18, progress);
    const centerX = width / 2;
    const centerY = height / 2;
    const targetX = focus ? focus.x : centerX;
    const targetY = focus ? focus.y : centerY;
    const focusX = centerX + (targetX - centerX) * focusBlend;
    const focusY = centerY + (targetY - centerY) * focusBlend;
    const translateX = centerX - focusX * scale;
    const translateY = centerY - focusY * scale;

    wordTransform.setAttribute(
      "transform",
      `translate(${translateX.toFixed(2)} ${translateY.toFixed(2)}) scale(${scale.toFixed(4)})`
    );

    const coverOpacity = 1 - smooth(0.72, 0.82, progress);
    const introOpacity = 1 - smooth(0.02, 0.16, progress);
    const revealOpacity = smooth(0.78, 0.92, progress);
    const heroPhotoOpacity = smooth(0.08, 0.42, progress);
    root.style.setProperty("--gp-hero-photo-opacity", heroPhotoOpacity.toFixed(3));
    art.style.opacity = String(coverOpacity);
    intro.style.opacity = String(introOpacity);
    intro.style.pointerEvents = progress < 0.16 ? "auto" : "none";
    intro.inert = progress >= 0.16;
    intro.setAttribute("aria-hidden", String(progress >= 0.16));

    const canChooseLetter = progress < 0.04;
    word.style.pointerEvents = canChooseLetter ? "auto" : "none";
    word.tabIndex = canChooseLetter ? 0 : -1;
    if (!canChooseLetter && document.activeElement === word) word.blur();

    reveal.style.opacity = String(revealOpacity);
    reveal.inert = progress < 0.88;
    reveal.setAttribute("aria-hidden", String(progress < 0.88));
    if (revealLink) revealLink.tabIndex = progress >= 0.88 ? 0 : -1;
    root.dataset.gpProgress = progress.toFixed(3);
  }

  function scheduleRender() {
    if (!animationFrame) animationFrame = window.requestAnimationFrame(render);
  }

  word.addEventListener("pointermove", (event) => {
    if (getProgress() >= 0.04) return;
    const letter = event.target.closest("[data-gp-hit-letter]");
    if (letter) setFocus(hitLetters.indexOf(letter));
  });

  word.addEventListener("pointerdown", (event) => {
    const letter = event.target.closest("[data-gp-hit-letter]");
    if (letter) setFocus(hitLetters.indexOf(letter));
  });

  word.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    setFocus(focusIndex + (event.key === "ArrowRight" ? 1 : -1));
    scheduleRender();
  });

  window.addEventListener("scroll", scheduleRender, { passive: true });
  window.addEventListener("resize", () => {
    if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(() => {
      resizeFrame = 0;
      layout();
    });
  }, { passive: true });

  motion.addEventListener("change", layout);
  layout();
  document.fonts.ready.then(layout);
})();
