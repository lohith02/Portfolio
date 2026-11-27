(function () {
  "use strict";

  const links = [
    { title: "Home", href: "index.html" },
    { title: "Work", href: "work.html" },
    { title: "Videos", href: "videos.html" },
    { title: "Contact", href: "contact.html" }
  ];

  function initFloatingDock() {
    if (document.querySelector(".floating-dock")) return;

    const dock = document.createElement("nav");
    dock.className = "floating-dock";
    dock.setAttribute("aria-label", "Main navigation");

    const pageName = window.location.pathname.split("/").pop() || "index.html";
    const hash = window.location.hash;

    links.forEach((link) => {
      const item = document.createElement("a");
      item.className = "floating-dock-link";
      item.href = link.href;
      item.textContent = link.title;

      const targetPage = link.href.split("#")[0];
      const targetHash = link.href.includes("#") ? `#${link.href.split("#")[1]}` : "";
      const isCurrentPage = targetPage === pageName;
      const isCurrentSection = targetHash && hash === targetHash;
      if ((isCurrentPage && (!targetHash || isCurrentSection)) || (targetPage === "" && pageName === "index.html")) {
        item.classList.add("is-active");
        item.setAttribute("aria-current", "page");
      }

      dock.appendChild(item);
    });

    document.body.appendChild(dock);

    const items = Array.from(dock.querySelectorAll(".floating-dock-link"));
    dock.addEventListener("mousemove", (event) => {
      items.forEach((item) => {
        const bounds = item.getBoundingClientRect();
        const center = bounds.left + bounds.width / 2;
        const distance = Math.abs(event.clientX - center);
        const scale = Math.max(1, 1.18 - Math.min(distance, 150) / 750);
        item.style.setProperty("--dock-scale", scale.toFixed(3));
      });
    });

    dock.addEventListener("mouseleave", () => {
      items.forEach((item) => item.style.setProperty("--dock-scale", "1"));
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFloatingDock);
  } else {
    initFloatingDock();
  }
})();
