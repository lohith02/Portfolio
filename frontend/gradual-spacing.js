(() => {
  const SELECTORS = [
    ".glyph-portal__scene-copy h2",
    "#home-archive-title",
    "#about-poster-title",
    ".touch-static-lockup",
    ".videos-intro h1",
    "#archive-heading",
    ".contact-hero h1",
    ".editorial-contact-left h1",
    "[data-gradual-spacing]",
  ];

  const targets = Array.from(document.querySelectorAll(SELECTORS.join(", ")));
  if (!targets.length) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function splitTextNodes(node, counter) {
    const childNodes = Array.from(node.childNodes);
    for (const child of childNodes) {
      if (child.nodeType === Node.TEXT_NODE) {
        const text = child.nodeValue || "";
        if (!text.trim() && text.length === 0) continue;

        const frag = document.createDocumentFragment();
        // Split into words & spaces so wrapping never breaks mid-word
        const tokens = text.split(/(\s+)/);
        for (const token of tokens) {
          if (!token) continue;
          if (/^\s+$/.test(token)) {
            const spaceSpan = document.createElement("span");
            spaceSpan.className = "gs-char";
            spaceSpan.style.setProperty("--gs-i", String(Math.min(counter.index++, 10)));
            spaceSpan.innerHTML = "&nbsp;";
            frag.appendChild(spaceSpan);
          } else {
            const wordSpan = document.createElement("span");
            wordSpan.className = "gs-word";
            for (const ch of Array.from(token)) {
              const charSpan = document.createElement("span");
              charSpan.className = "gs-char";
              charSpan.style.setProperty("--gs-i", String(Math.min(counter.index++, 10)));
              charSpan.textContent = ch;
              wordSpan.appendChild(charSpan);
            }
            frag.appendChild(wordSpan);
          }
        }
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        splitTextNodes(child, counter);
      }
    }
  }

  const scrollTargets = [];
  let portalHeading = null;

  targets.forEach((el) => {
    if (el.dataset.gsReady === "true") return;
    el.dataset.gsReady = "true";
    el.classList.add("gs-target");

    const rawText = (el.textContent || "").trim().replace(/\s+/g, " ");
    if (rawText && !el.getAttribute("aria-label")) {
      el.setAttribute("aria-label", rawText);
    }

    splitTextNodes(el, { index: 0 });

    if (reduced) {
      el.classList.add("is-gs-visible");
      return;
    }

    if (el.closest("[data-glyph-portal]")) {
      portalHeading = el;
    } else {
      scrollTargets.push(el);
    }
  });

  if (reduced) return;

  // Observe standard page/scroll headings — reveal once and stay legible
  if (scrollTargets.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-gs-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -2% 0px" },
    );

    scrollTargets.forEach((el) => io.observe(el));
  } else {
    scrollTargets.forEach((el) => el.classList.add("is-gs-visible"));
  }

  // Trigger "Every frame holds a feeling." right when the glyph portal reveals it
  if (portalHeading) {
    const portalRoot = document.querySelector("[data-glyph-portal]");
    const syncPortal = () => {
      const p = Number.parseFloat(portalRoot?.dataset.gpProgress || "0");
      if (p >= 0.78) {
        portalHeading.classList.add("is-gs-visible");
      } else if (p < 0.68) {
        portalHeading.classList.remove("is-gs-visible");
      }
    };

    if (portalRoot && "MutationObserver" in window) {
      const mo = new MutationObserver(syncPortal);
      mo.observe(portalRoot, { attributes: true, attributeFilter: ["data-gp-progress"] });
      syncPortal();
    } else {
      portalHeading.classList.add("is-gs-visible");
    }
  }
})();
