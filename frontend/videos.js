(function () {
  "use strict";

  /*
   * Clean film collection config.
   * Add future Celebrations, Portraits & Traditional, Events, Couples, or Automotive
   * entries directly to this array — no page rewrite needed.
   *
   * Supported fields:
   * - number:      editorial index ("01", "02", ...)
   * - title:       descriptive public title (never a raw filename)
   * - category:    short film category label
   * - description: one honest sentence describing the film
   * - duration:    real duration string (e.g. "2:14"), or "" to omit
   * - aspect:      "16:9" (landscape) or "9:16" (vertical)
   * - poster:      path to a real representative frame from this video, or "" if pending
   * - source:      embed URL (Google Drive preview) or direct .mp4 path
   */
  const FILMS = [
    {
      number: "01",
      title: "A Day Full of Laughter",
      category: "Birthday Film",
      description: "A joyful celebration filled with family, friends, and candid moments.",
      duration: "",
      aspect: "16:9",
      poster: "",
      source: "https://drive.google.com/file/d/1JMLiatID-vkFpiUtGi6XSomDysP2IK9Q/preview"
    },
    {
      number: "02",
      title: "Little Moments",
      category: "Documentary Short",
      description: "Small expressions and everyday moments, preserved as a short visual story.",
      duration: "",
      aspect: "9:16",
      poster: "",
      source: "https://drive.google.com/file/d/1yKFuvbeE31Nb5e5UNqZYFsymDS-nvrNJ/preview"
    }
  ];

  let activeTrigger = null;

  function createFilmCard(film, onPlay) {
    const article = document.createElement("article");
    article.className = "film-entry";
    article.setAttribute("data-aspect", film.aspect);

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "film-frame-trigger";
    trigger.setAttribute("aria-label", `Play ${film.title} (${film.category}, ${film.aspect})`);

    if (film.poster) {
      const img = document.createElement("img");
      img.className = "film-poster-img";
      img.src = film.poster;
      img.alt = `Still frame from ${film.title} — ${film.category}`;
      img.loading = film.number === "01" ? "eager" : "lazy";
      img.decoding = "async";
      trigger.appendChild(img);

      const scrim = document.createElement("span");
      scrim.className = "film-poster-scrim";
      scrim.setAttribute("aria-hidden", "true");
      trigger.appendChild(scrim);
    }

    const play = document.createElement("span");
    play.className = "film-play-btn";
    play.setAttribute("aria-hidden", "true");
    play.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
    trigger.appendChild(play);

    if (!film.poster) {
      const note = document.createElement("p");
      note.className = "film-poster-note";
      note.setAttribute("aria-hidden", "true");
      note.textContent = "Click to play";
      trigger.appendChild(note);
    }

    trigger.addEventListener("click", () => onPlay(film, trigger));

    const meta = document.createElement("div");
    meta.className = "film-meta";

    const category = document.createElement("p");
    category.className = "film-category";
    category.textContent = film.category;
    meta.appendChild(category);

    const title = document.createElement("h2");
    title.className = "film-title";
    title.textContent = film.title;
    meta.appendChild(title);

    const desc = document.createElement("p");
    desc.className = "film-description";
    desc.textContent = film.description;
    meta.appendChild(desc);

    if (film.duration) {
      const dur = document.createElement("p");
      dur.className = "film-duration";
      dur.textContent = film.duration;
      meta.appendChild(dur);
    }

    article.appendChild(trigger);
    article.appendChild(meta);
    return article;
  }

  function initFilmsPage() {
    const grid = document.getElementById("filmsCollection");
    const modal = document.getElementById("filmModal");
    const modalTitle = document.getElementById("filmModalTitle");
    const modalStage = document.getElementById("filmModalStage");
    const closeBtn = document.getElementById("filmModalClose");
    if (!grid || !modal || !modalTitle || !modalStage || !closeBtn) return;

    function closeModal() {
      if (modal.hidden) return;
      modal.hidden = true;
      modalStage.innerHTML = "";
      modalStage.classList.remove("is-landscape", "is-portrait");
      document.body.style.overflow = "";
      if (activeTrigger) {
        activeTrigger.focus();
        activeTrigger = null;
      }
    }

    function openModal(film, trigger) {
      activeTrigger = trigger;
      modalTitle.textContent = film.title;
      modalStage.innerHTML = "";
      modalStage.classList.toggle("is-portrait", film.aspect === "9:16");
      modalStage.classList.toggle("is-landscape", film.aspect !== "9:16");

      if (/\.mp4(\?|$)/i.test(film.source)) {
        const video = document.createElement("video");
        video.className = "film-modal-video";
        video.src = film.source;
        video.controls = true;
        video.playsInline = true;
        video.preload = "metadata";
        video.setAttribute("aria-label", film.title);
        modalStage.appendChild(video);
      } else {
        const iframe = document.createElement("iframe");
        iframe.className = "film-modal-iframe";
        iframe.src = film.source;
        iframe.title = film.title;
        iframe.allow = "fullscreen";
        iframe.allowFullscreen = true;
        iframe.loading = "lazy";
        modalStage.appendChild(iframe);
      }

      modal.hidden = false;
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    }

    grid.innerHTML = "";
    FILMS.forEach((film) => {
      grid.appendChild(createFilmCard(film, openModal));
    });

    closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) closeModal();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFilmsPage, { once: true });
  } else {
    initFilmsPage();
  }
})();
