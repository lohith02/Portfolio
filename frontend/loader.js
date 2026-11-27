(function () {
  "use strict";

  const loader = document.createElement("div");
  loader.className = "site-loader";
  loader.setAttribute("role", "status");
  loader.setAttribute("aria-label", "Loading");
  loader.innerHTML = `
    <div class="loader-one" aria-hidden="true">
      <span></span>
      <span></span>
      <span></span>
    </div>
  `;

  if (document.body) {
    document.body.prepend(loader);
  } else {
    document.addEventListener("DOMContentLoaded", () => document.body.prepend(loader), { once: true });
  }

  const startTime = Date.now();
  const minDisplayMs = 750;
  let hidden = false;

  function hideLoader() {
    if (hidden) return;
    hidden = true;
    const elapsed = Date.now() - startTime;
    const remaining = Math.max(0, minDisplayMs - elapsed);
    window.setTimeout(() => {
      loader.classList.add("is-hidden");
      window.setTimeout(() => loader.remove(), 350);
    }, remaining);
  }

  if (document.readyState === "complete") {
    hideLoader();
  } else {
    window.addEventListener("load", hideLoader, { once: true });
    window.setTimeout(hideLoader, 2500);
  }
})();
