(function () {
  "use strict";

  function mountVideoEmbed(card) {
    const frame = card.querySelector(".video-frame");
    const trigger = card.querySelector(".video-poster-btn");
    const embedSrc = card.getAttribute("data-embed-src");
    const embedTitle = card.getAttribute("data-embed-title") || "Portfolio video";
    if (!frame || !embedSrc || frame.querySelector("iframe")) return;

    const iframe = document.createElement("iframe");
    iframe.src = embedSrc;
    iframe.title = embedTitle;
    iframe.allow = "autoplay; fullscreen";
    iframe.allowFullscreen = true;
    iframe.loading = "lazy";
    iframe.className = "video-embed-iframe";

    if (trigger) trigger.remove();
    const badge = frame.querySelector(".video-placeholder");
    if (badge) badge.remove();

    frame.classList.add("is-playing");
    frame.appendChild(iframe);
  }

  function initVideoPosters() {
    document.querySelectorAll(".video-card[data-embed-src]").forEach((card) => {
      const trigger = card.querySelector(".video-poster-btn");
      if (!trigger) return;
      trigger.addEventListener("click", () => mountVideoEmbed(card));
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initVideoPosters, { once: true });
  } else {
    initVideoPosters();
  }
})();
