(function () {
  "use strict";

  const SESSION_KEY = "clkzzz_site_loaded";
  let isInternalNav = false;
  try {
    isInternalNav = sessionStorage.getItem(SESSION_KEY) === "1";
    sessionStorage.setItem(SESSION_KEY, "1");
  } catch (_) {
    isInternalNav = false;
  }

  if (!isInternalNav && document.referrer) {
    try {
      isInternalNav = new URL(document.referrer).origin === window.location.origin;
    } catch (_) {
      isInternalNav = false;
    }
  }

  // Internal navigation is instant with no loader.
  if (isInternalNav) return;

  // First load only: non-blocking top progress bar (no full-screen black overlay, no artificial delay).
  const loader = document.createElement("div");
  loader.className = "site-loader-bar";
  loader.setAttribute("role", "status");
  loader.setAttribute("aria-label", "Loading");

  if (document.body) {
    document.body.prepend(loader);
  } else {
    document.addEventListener("DOMContentLoaded", () => document.body.prepend(loader), { once: true });
  }

  let hidden = false;
  function hideLoader() {
    if (hidden) return;
    hidden = true;
    loader.classList.add("is-hidden");
    window.setTimeout(() => loader.remove(), 220);
  }

  if (document.readyState === "interactive" || document.readyState === "complete") {
    hideLoader();
  } else {
    document.addEventListener("DOMContentLoaded", hideLoader, { once: true });
    window.setTimeout(hideLoader, 500);
  }
})();
