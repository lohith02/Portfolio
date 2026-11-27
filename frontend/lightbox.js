// Universal Lightbox Bridge
(function () {
  if (typeof window.initLightbox === "undefined") {
    window.initLightbox = function () {
      if (window.__portfolioLightbox && typeof window.__portfolioLightbox.openPhoto === "function") {
        // Handled globally by script.js
      }
    };
  }
})();
