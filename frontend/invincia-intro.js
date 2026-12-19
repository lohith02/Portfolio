(function () {
  "use strict";

  const root = document.documentElement;
  const intro = document.querySelector(".invincia-intro");
  if (!intro || !root.hasAttribute("data-invincia-intro")) return;

  const introConfigs = {
    "kal-utsav": {
      ariaLabel: "KAL-UTSAV collection introduction",
      word: "KAL-UTSAV",
      photos: [
        "assets/kal-utsav/kal-utsav-1.jpg",
        "assets/kal-utsav/kal-utsav-8.jpg",
        "assets/kal-utsav/kal-utsav-9.jpg",
        "assets/kal-utsav/kal-utsav-17.jpg",
        "assets/kal-utsav/kal-utsav-18.jpg",
        "assets/kal-utsav/kal-utsav-28.jpg"
      ]
    },
    portraits: {
      ariaLabel: "Portraits in Stillness collection introduction",
      word: "PORTRAITS",
      photos: [
        "assets/portraits/media_1794279770790_7010941b.jpg?v=master",
        "assets/portraits/media_1794279770784_37dfbba0.jpg?v=master",
        "assets/portraits/media_1794279770792_ce5bb7a3.jpg?v=master",
        "assets/portraits/media_1794379185838_5f9a7a76.jpg?v=master",
        "assets/portraits/media_1794388620883_cf949b64.jpg?v=master",
        "assets/portraits/media_1794388620889_8277b879.jpg?v=master"
      ]
    },
    automotive: {
      ariaLabel: "Automotive Dynamics collection introduction",
      word: "AUTOMOTIVE",
      photos: [
        "assets/automotive/automotive-1.jpg?v=master",
        "assets/automotive/automotive-2.jpg?v=master",
        "assets/automotive/automotive-3.jpg?v=master",
        "assets/automotive/automotive-4.jpg?v=master",
        "assets/automotive/automotive-1.jpg?v=master",
        "assets/automotive/automotive-2.jpg?v=master"
      ]
    }
  };

  const activeConfig = introConfigs[root.dataset.introCollection];
  if (activeConfig) {
    intro.setAttribute("aria-label", activeConfig.ariaLabel);
    const wordEl = intro.querySelector(".invincia-intro-word");
    if (wordEl) {
      wordEl.setAttribute("aria-label", activeConfig.word);
      wordEl.innerHTML = Array.from(activeConfig.word)
        .map((ch) => `<span><span>${ch}</span></span>`)
        .join("");
    }
    intro.querySelectorAll(".invincia-intro-face img").forEach((img, idx) => {
      if (activeConfig.photos[idx]) img.src = activeConfig.photos[idx];
    });
  }

  const enterButton = intro.querySelector(".invincia-intro-cue");
  const topCurtain = intro.querySelector(".invincia-intro-curtain--top");
  const main = document.querySelector("main");
  const header = document.querySelector(".gallery-page-header");
  const mobileMenu = document.querySelector(".mobile-menu");
  const revealDuration = 350;
  let revealComplete = false;
  let enterRequested = false;
  let finished = false;
  let startY = 0;
  if (main) main.inert = true;
  if (header) header.inert = true;
  if (mobileMenu) mobileMenu.inert = true;

  function finish() {
    if (finished) return;
    finished = true;
    intro.remove();
    root.dataset.invinciaDone = "true";
    delete root.dataset.invinciaIntro;
    delete root.dataset.invinciaEntering;
    delete root.dataset.introCollection;
    if (main) main.inert = false;
    if (header) header.inert = false;
    if (mobileMenu) mobileMenu.inert = false;
    window.removeEventListener("wheel", onWheel);
    intro.removeEventListener("touchstart", onTouchStart);
    intro.removeEventListener("touchend", onTouchEnd);
    window.removeEventListener("keydown", onKeyDown);
  }

  function enter() {
    if (finished || enterRequested) return;
    enterRequested = true;
    if (revealComplete) beginCurtain();
  }

  function beginCurtain() {
    if (finished || root.hasAttribute("data-invincia-entering")) return;
    root.dataset.invinciaEntering = "true";
    window.setTimeout(finish, 900);
  }

  function onWheel(event) {
    if (event.deltaY <= 0 || finished) return;
    event.preventDefault();
    enter();
  }

  function onTouchStart(event) {
    startY = event.changedTouches[0].clientY;
  }

  function onTouchEnd(event) {
    if (startY - event.changedTouches[0].clientY > 10) enter();
  }

  function onKeyDown(event) {
    if (event.key === "Escape") {
      finish();
      return;
    }
    if (["ArrowDown", "PageDown", " ", "End"].includes(event.key)) {
      if (event.target instanceof Element && event.target.closest("button, a, input, textarea")) return;
      event.preventDefault();
      enter();
    }
  }

  enterButton?.addEventListener("click", enter);
  window.addEventListener("wheel", onWheel, { passive: false });
  intro.addEventListener("touchstart", onTouchStart, { passive: true });
  intro.addEventListener("touchend", onTouchEnd, { passive: true });
  window.addEventListener("keydown", onKeyDown);

  window.setTimeout(() => {
    revealComplete = true;
    if (enterRequested) beginCurtain();
  }, revealDuration);

  topCurtain?.addEventListener("transitionend", (event) => {
    if (event.propertyName === "transform" && root.hasAttribute("data-invincia-entering")) {
      finish();
    }
  }, { once: true });
})();
