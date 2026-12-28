/* ================= HEADER & MOBILE NAVIGATION ================= */
const menuToggle = document.querySelector(".menu-toggle");
const mobileMenu = document.querySelector(".mobile-menu");

function setMobileMenuOpen(open) {
  if (!menuToggle || !mobileMenu) return;
  mobileMenu.classList.toggle("active", open);
  menuToggle.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  document.body.style.overflow = open ? "hidden" : "";
}

menuToggle?.addEventListener("click", () => {
  const isOpen = mobileMenu?.classList.contains("active");
  setMobileMenuOpen(!isOpen);
});

document.querySelectorAll(".mobile-menu a").forEach((link) => {
  link.addEventListener("click", () => setMobileMenuOpen(false));
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mobileMenu?.classList.contains("active")) {
    setMobileMenuOpen(false);
  }
});

/* ================= ABOUT LANYARD POINTER MOTION ================= */
(function initAboutLanyard() {
  const section = document.getElementById("about");
  const lanyard = section?.querySelector(".about-lanyard");
  if (!section || !lanyard || window.matchMedia("(pointer: coarse)").matches) return;

  section.addEventListener("pointermove", (event) => {
    const rect = section.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    lanyard.style.setProperty("--lanyard-tilt-x", `${(-y * 5).toFixed(2)}deg`);
    lanyard.style.setProperty("--lanyard-tilt-y", `${(x * 7).toFixed(2)}deg`);
  });

  section.addEventListener("pointerleave", () => {
    lanyard.style.setProperty("--lanyard-tilt-x", "0deg");
    lanyard.style.setProperty("--lanyard-tilt-y", "0deg");
  });
})();

/* ================= REDESIGNED CLIKZZ DOCKING LOGO ON SCROLL (NO CURSOR MOVEMENT) ================= */
const mainDockingLogo = document.getElementById("mainDockingLogo");

if (mainDockingLogo) {
  function getDockConfig() {
    const isMobile = window.innerWidth <= 720;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    return {
      isMobile,
      startTop: vh * 0.48,              // Centered in hero
      startLeft: vw * 0.5,              // Centered in screen
      endTop: isMobile ? 20 : 25,       // Top-left header vertical alignment
      endLeft: isMobile ? 24 : 40,      // Top-left header horizontal alignment
      startScale: 1,                    // Full hero size
      endScale: isMobile ? 0.32 : 0.22, // Proportionate header logo size
      scrollDistance: isMobile ? 380 : 480 // Smooth scroll distance to complete dock
    };
  }

  let dockConfig = getDockConfig();
  window.addEventListener("resize", () => {
    dockConfig = getDockConfig();
  });

  // Natural smooth ease for docking
  function dockEase(t) {
    return Math.sin((t * Math.PI) / 2);
  }

  let smoothScrollY = window.scrollY;

  function renderDockingLogo() {
    // Silky smooth scroll lerp
    smoothScrollY += (window.scrollY - smoothScrollY) * 0.09;

    const progress = Math.min(Math.max(smoothScrollY, 0) / dockConfig.scrollDistance, 1);
    const eased = dockEase(progress);

    // Smooth docking position from hero center to top-left corner
    const currentTop = dockConfig.startTop + (dockConfig.endTop - dockConfig.startTop) * eased;
    const currentLeft = dockConfig.startLeft + (dockConfig.endLeft - dockConfig.startLeft) * eased;
    const currentScale = dockConfig.startScale + (dockConfig.endScale - dockConfig.startScale) * eased;
    const translateX = -50 + (50 * eased);
    const translateY = -50 + (50 * eased);

    mainDockingLogo.style.top = `${currentTop.toFixed(2)}px`;
    mainDockingLogo.style.left = `${currentLeft.toFixed(2)}px`;
    mainDockingLogo.style.transform = `translate(${translateX.toFixed(2)}%, ${translateY.toFixed(2)}%) scale(${currentScale.toFixed(4)})`;

    // Synchronize Archived Works entrance: gently glide upward slowly with the logo
    const foldersSection = document.getElementById("folders");
    const foldersHeader = foldersSection?.querySelector(".section-header-wrap");
    if (foldersHeader) {
      const headerTranslateY = Math.max(0, (1 - progress) * 60);
      const headerOpacity = Math.min(1, 0.4 + (progress * 0.6));
      foldersHeader.style.transform = `translateY(${headerTranslateY.toFixed(1)}px)`;
      foldersHeader.style.opacity = headerOpacity.toFixed(2);
    }

    requestAnimationFrame(renderDockingLogo);
  }

  requestAnimationFrame(renderDockingLogo);

  // Smooth click back to top
  mainDockingLogo.addEventListener("click", (e) => {
    if (window.location.pathname.endsWith("index.html") || window.location.pathname === "/" || window.location.pathname === "") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });
}

/* ================= CLIKZZ PIXEL-BY-PIXEL INTERACTIVE LOGO ENGINE ================= */
(function initPixelLogo() {
  const canvas = document.getElementById("logoPixelCanvas");
  const crispImg = document.getElementById("logoCrispImg");
  const dockingLogo = document.getElementById("mainDockingLogo");

  if (!canvas || !dockingLogo) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const sourceImg = new Image();
  sourceImg.crossOrigin = "anonymous";
  sourceImg.src = "assets/clikzz-brand-master.png";

  const CW = 900;
  const CH = 226;
  canvas.width = CW;
  canvas.height = CH;

  const CELL_SIZE = 8; // Pixel grid size
  const cols = Math.ceil(CW / CELL_SIZE);
  const rows = Math.ceil(CH / CELL_SIZE);

  let cells = [];
  let isReady = false;
  let totalVisibleCells = 0;
  let unlockedCount = 0;
  let allRevealed = false;

  sourceImg.onload = () => {
    const offCanvas = document.createElement("canvas");
    offCanvas.width = CW;
    offCanvas.height = CH;
    const offCtx = offCanvas.getContext("2d");
    offCtx.drawImage(sourceImg, 0, 0, CW, CH);

    const imgData = offCtx.getImageData(0, 0, CW, CH).data;

    cells = [];
    totalVisibleCells = 0;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = Math.min(Math.floor((c + 0.5) * CELL_SIZE), CW - 1);
        const cy = Math.min(Math.floor((r + 0.5) * CELL_SIZE), CH - 1);
        const idx = (cy * CW + cx) * 4;

        const red = imgData[idx];
        const green = imgData[idx + 1];
        const blue = imgData[idx + 2];
        const alpha = imgData[idx + 3] / 255;

        // Skip transparent pixel zones
        if (alpha < 0.06) continue;

        totalVisibleCells++;

        cells.push({
          x: c * CELL_SIZE,
          y: r * CELL_SIZE,
          cx: (c + 0.5) * CELL_SIZE,
          cy: (r + 0.5) * CELL_SIZE,
          r: red,
          g: green,
          b: blue,
          targetAlpha: alpha,
          currentAlpha: 0.0, // starts plain / blank
          unlocked: false,
          glow: 0,
          // Slower fade-in speed per cell for cinematic pacing
          speed: 0.015 + Math.random() * 0.016
        });
      }
    }

    isReady = true;
    requestAnimationFrame(renderPixelLoop);
  };

  // Proximity unlock function: awakens pixels near the cursor
  function unlockNear(canvasX, canvasY, radius) {
    if (!isReady || allRevealed) return;
    const rSq = radius * radius;

    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      if (cell.unlocked) continue;

      const dx = cell.cx - canvasX;
      const dy = cell.cy - canvasY;
      if (dx * dx + dy * dy <= rSq) {
        cell.unlocked = true;
        cell.glow = 1.0;
        unlockedCount++;
      }
    }

    if (totalVisibleCells > 0 && unlockedCount >= totalVisibleCells * 0.95) {
      allRevealed = true;
      if (crispImg) crispImg.classList.add("is-fully-revealed");
    }
  }

  // Interactive Cursor Tracking: As cursor moves over logo, pixels fade in!
  function handlePointer(clientX, clientY) {
    if (!isReady) return;
    const rect = canvas.getBoundingClientRect();
    if (
      clientX >= rect.left - 40 &&
      clientX <= rect.right + 40 &&
      clientY >= rect.top - 40 &&
      clientY <= rect.bottom + 40
    ) {
      const scaleX = CW / rect.width;
      const scaleY = CH / rect.height;
      const canvasX = (clientX - rect.left) * scaleX;
      const canvasY = (clientY - rect.top) * scaleY;

      unlockNear(canvasX, canvasY, 95);
    }
  }

  window.addEventListener("mousemove", (e) => {
    handlePointer(e.clientX, e.clientY);
  });

  window.addEventListener("touchmove", (e) => {
    if (e.touches.length) {
      handlePointer(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  // Ambient slow progressive reveal ("the fade in should be slower than this")
  let ambientFrame = 0;
  function tickAmbientSlowReveal() {
    ambientFrame++;
    // Slowly unlock 1-2 random pixels periodically so it also reveals gracefully
    if (ambientFrame % 3 === 0 && !allRevealed && cells.length) {
      for (let k = 0; k < 2; k++) {
        const randIdx = Math.floor(Math.random() * cells.length);
        const cell = cells[randIdx];
        if (cell && !cell.unlocked) {
          cell.unlocked = true;
          cell.glow = 0.5;
          unlockedCount++;
        }
      }
    }
  }

  function renderPixelLoop() {
    if (!isReady) return;

    tickAmbientSlowReveal();

    ctx.clearRect(0, 0, CW, CH);

    let activeCount = 0;

    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];

      if (cell.unlocked && cell.currentAlpha < cell.targetAlpha) {
        cell.currentAlpha += (cell.targetAlpha - cell.currentAlpha) * cell.speed;
        if (cell.currentAlpha > cell.targetAlpha * 0.98) {
          cell.currentAlpha = cell.targetAlpha;
        }
      }

      if (cell.currentAlpha > 0.01) {
        activeCount++;

        // Render pixel block with glow when recently awakened by cursor
        if (cell.glow > 0.05) {
          const g = cell.glow;
          const r = Math.min(255, Math.floor(cell.r + g * (255 - cell.r)));
          const gr = Math.min(255, Math.floor(cell.g + g * (235 - cell.g)));
          const b = Math.min(255, Math.floor(cell.b + g * (160 - cell.b)));

          ctx.fillStyle = `rgba(${r}, ${gr}, ${b}, ${cell.currentAlpha.toFixed(3)})`;
          ctx.fillRect(cell.x, cell.y, CELL_SIZE - 0.6, CELL_SIZE - 0.6);
          cell.glow *= 0.92;
        } else {
          ctx.fillStyle = `rgba(${cell.r}, ${cell.g}, ${cell.b}, ${cell.currentAlpha.toFixed(3)})`;
          ctx.fillRect(cell.x, cell.y, CELL_SIZE - 0.6, CELL_SIZE - 0.6);
        }
      }
    }

    if (totalVisibleCells > 0 && activeCount >= totalVisibleCells * 0.92) {
      if (crispImg && !crispImg.classList.contains("is-fully-revealed")) {
        crispImg.classList.add("is-fully-revealed");
      }
    }

    requestAnimationFrame(renderPixelLoop);
  }

  // When scrolling, unlock remaining pixels so it's solid and crisp in header
  window.addEventListener("scroll", () => {
    if (window.scrollY > 40 && !allRevealed && cells.length) {
      for (let i = 0; i < cells.length; i++) {
        cells[i].unlocked = true;
      }
      allRevealed = true;
      if (crispImg) crispImg.classList.add("is-fully-revealed");
    }
  }, { passive: true });
})();

/* ================= 16:9 FOLDER CARDS (SIMPLE, CLEAN INTERACTION) ================= */
// 3D cursor popping effect removed in favor of a clean, simple presentation

/* ================= 3D CURSOR PROXIMITY ON PHOTO CARDS & MARQUEE CLICK LOCK ================= */
function initTiltCards() {
  const tiltCards = document.querySelectorAll(".tilt-card, .photo-card-popup");
  if (tiltCards.length && window.matchMedia("(pointer: fine)").matches) {
    tiltCards.forEach((card) => {
      if (card.dataset.tiltBound === "true") return;
      card.dataset.tiltBound = "true";

      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = ((centerY - y) / centerY) * 10;
        const rotateY = ((x - centerX) / centerX) * 10;

        card.style.transform = `perspective(800px) translateY(-8px) scale(1.04) translateZ(20px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "perspective(800px) translateY(0px) scale(1) translateZ(0px) rotateX(0deg) rotateY(0deg)";
      });
    });
  }

  // Ensure marquee photos have zoom-in cursor so visitors know they can inspect in fullscreen
  const marqueeCards = document.querySelectorAll(".folder-marquee-track .photo-card-popup, .folder-marquee-outer .photo-card-popup");
  marqueeCards.forEach((card) => {
    card.style.cursor = "zoom-in";
  });
}

/* ================= FOLDER EXPAND / COLLAPSE (VIEW ALL PHOTOS) ================= */
function initFolderToggles() {
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".folder-toggle-btn");
    if (!btn) return;
    
    e.preventDefault();
    const block = btn.closest(".event-folder-block");
    if (!block) return;
    const drawer = block.querySelector(".folder-expanded-drawer");
    if (!drawer) return;

    const isCurrentlyOpen = drawer.classList.contains("is-open");
    const defaultText = btn.dataset.defaultText || "VIEW ALL PHOTOS";
    const openText = btn.dataset.openText || "CLOSE FOLDER";

    if (isCurrentlyOpen) {
      drawer.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
      const btnText = btn.querySelector(".btn-text");
      if (btnText) btnText.textContent = defaultText;
      const btnIcon = btn.querySelector(".btn-icon");
      if (btnIcon && (btnIcon.textContent === "−" || btnIcon.textContent === "-")) btnIcon.textContent = "+";
    } else {
      drawer.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
      const btnText = btn.querySelector(".btn-text");
      if (btnText) btnText.textContent = openText;
      const btnIcon = btn.querySelector(".btn-icon");
      if (btnIcon && btnIcon.textContent === "+") btnIcon.textContent = "−";

      setTimeout(() => {
        drawer.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 100);
    }
  });
}

/* ================= FULLSCREEN LIGHTBOX VIEWER ================= */
const lightboxState = {
  isOpen: false,
  activeIndex: 0,
  pool: []
};

function getFreshLightboxPool() {
  const eligibleImages = Array.from(
    document.querySelectorAll(
      ".collection-photo-media img, .collection-photo-item img, .gallery-photo img, .photo-card-popup img, .photo-card-inner img, .folder-marquee-track img"
    )
  ).filter((el) => !el.closest("a.folder-card-16-9") && !el.closest("a.skewed-carousel-card"));

  const seenSrcs = new Set();
  const pool = [];
  for (const img of eligibleImages) {
    const src = img.currentSrc || img.src || img.getAttribute("src");
    if (src && !seenSrcs.has(src)) {
      seenSrcs.add(src);
      pool.push(img);
    }
  }
  return pool;
}

function renderLightbox() {
  let lightbox = document.querySelector(".lightbox");
  if (!lightbox) {
    initLightbox();
    lightbox = document.querySelector(".lightbox");
  }
  if (!lightbox) return;

  const pool = lightboxState.pool && lightboxState.pool.length ? lightboxState.pool : getFreshLightboxPool();
  if (!pool.length) return;

  lightboxState.pool = pool;
  lightboxState.activeIndex = (lightboxState.activeIndex + pool.length) % pool.length;

  const target = pool[lightboxState.activeIndex];
  const src = target.currentSrc || target.src || target.getAttribute("src");
  const card = target.closest(".collection-photo-item, .photo-card-popup, .tilt-card");
  const alt = target.alt || card?.querySelector("h4")?.textContent || "Selected Frame";

  const lightboxImg = lightbox.querySelector(".lightbox-image");
  const lightboxCaption = lightbox.querySelector(".lightbox-caption");

  if (lightboxImg) {
    lightboxImg.src = src;
    lightboxImg.alt = alt;
  }
  if (lightboxCaption) {
    lightboxCaption.textContent = `${String(lightboxState.activeIndex + 1).padStart(2, "0")} / ${alt}`;
  }

  lightbox.classList.add("is-open");
  document.body.classList.add("lightbox-open");
  lightboxState.isOpen = true;
}

function openLightbox(idx, pool) {
  if (Array.isArray(pool) && pool.length) {
    lightboxState.pool = pool;
  } else {
    lightboxState.pool = getFreshLightboxPool();
  }
  lightboxState.activeIndex = typeof idx === "number" ? idx : 0;
  renderLightbox();
}

function nextLightboxPhoto() {
  if (!lightboxState.pool.length) {
    lightboxState.pool = getFreshLightboxPool();
  }
  if (!lightboxState.pool.length) return;
  lightboxState.activeIndex = (lightboxState.activeIndex + 1) % lightboxState.pool.length;
  renderLightbox();
}

function prevLightboxPhoto() {
  if (!lightboxState.pool.length) {
    lightboxState.pool = getFreshLightboxPool();
  }
  if (!lightboxState.pool.length) return;
  lightboxState.activeIndex = (lightboxState.activeIndex - 1 + lightboxState.pool.length) % lightboxState.pool.length;
  renderLightbox();
}

function closeLightbox() {
  const lightbox = document.querySelector(".lightbox");
  if (lightbox) {
    lightbox.classList.remove("is-open");
  }
  document.body.classList.remove("lightbox-open");
  lightboxState.isOpen = false;
}

function initLightbox() {
  let lightbox = document.querySelector(".lightbox");
  if (!lightbox) {
    lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "Photo viewer");
    lightbox.innerHTML = `
      <button class="lightbox-close" type="button" aria-label="Close viewer" title="Close (Esc)">&times;</button>
      <button class="lightbox-prev" type="button" aria-label="Previous photo" title="Previous (&larr;)">&larr;</button>
      <figure class="lightbox-figure">
        <div class="lightbox-img-wrapper">
          <img class="lightbox-image" alt="" />
        </div>
        <figcaption class="lightbox-caption"></figcaption>
      </figure>
      <button class="lightbox-next" type="button" aria-label="Next photo" title="Next (&rarr;)">&rarr;</button>
    `;
    document.body.appendChild(lightbox);
  }

  if (!lightbox.dataset.listenersBound) {
    lightbox.dataset.listenersBound = "true";

    lightbox.querySelector(".lightbox-close")?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeLightbox();
    });

    lightbox.querySelector(".lightbox-prev")?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      prevLightboxPhoto();
    });

    lightbox.querySelector(".lightbox-next")?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      nextLightboxPhoto();
    });

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target.classList.contains("lightbox-figure")) {
        closeLightbox();
      }
    });

    document.addEventListener("keydown", (e) => {
      const lb = document.querySelector(".lightbox");
      if (!lb || !lb.classList.contains("is-open")) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prevLightboxPhoto();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        nextLightboxPhoto();
      }
    });
  }

  window.initLightbox = initLightbox;
  window.__portfolioLightbox = {
    openPhoto: openLightbox,
    closePhoto: closeLightbox,
    nextPhoto: nextLightboxPhoto,
    prevPhoto: prevLightboxPhoto
  };

  // Attach document-level click delegation once
  if (!document.__lightboxClickDelegated) {
    document.__lightboxClickDelegated = true;
    document.addEventListener("click", (e) => {
      // Direct click on close symbol anywhere
      const closeBtn = e.target.closest(".lightbox-close");
      if (closeBtn) {
        e.preventDefault();
        e.stopPropagation();
        closeLightbox();
        return;
      }

      // Direct click on prev arrow symbol anywhere
      const prevBtn = e.target.closest(".lightbox-prev");
      if (prevBtn) {
        e.preventDefault();
        e.stopPropagation();
        prevLightboxPhoto();
        return;
      }

      // Direct click on next arrow symbol anywhere
      const nextBtn = e.target.closest(".lightbox-next");
      if (nextBtn) {
        e.preventDefault();
        e.stopPropagation();
        nextLightboxPhoto();
        return;
      }

      // Never open if clicking links, buttons or folder navigation
      if (e.target.closest("a.folder-card-16-9, a.skewed-carousel-card, a.event-folder-link-btn, nav, button")) {
        return;
      }

      // Check if clicked inside any photo item, card or direct img
      const card = e.target.closest(".collection-photo-item, .gallery-photo, .photo-card-popup, .photo-card-inner");
      const img = e.target.closest(".collection-photo-item img, .collection-photo-media img, .gallery-photo img, .photo-card-inner img, .folder-marquee-track img");

      if (!card && !img) return;

      const targetImg = img || card?.querySelector("img");
      if (!targetImg) return;

      e.preventDefault();
      e.stopPropagation();

      const pool = getFreshLightboxPool();
      const targetSrc = targetImg.currentSrc || targetImg.src || targetImg.getAttribute("src");
      const idx = pool.findIndex(el => (el.currentSrc || el.src || el.getAttribute("src")) === targetSrc);
      openLightbox(idx >= 0 ? idx : 0, pool);
    });
  }
}

/* ================= UNIVERSAL ONE-BY-ONE KINETIC WORD ENTRANCE ON EVERY PAGE ================= */
function wrapElementWords(el, startIndex = 0) {
  if (!el || el.dataset.wordsWrapped === "true") return startIndex;
  el.dataset.wordsWrapped = "true";

  let wordIdx = startIndex;

  function wrapNode(node, isEm = false) {
    const text = node.textContent;
    const tokens = text.match(/\S+|\s+/g) || [];
    const fragment = document.createDocumentFragment();

    tokens.forEach((tok) => {
      if (/^\s+$/.test(tok)) {
        fragment.appendChild(document.createTextNode(tok));
      } else {
        const mask = document.createElement("span");
        mask.className = "kinetic-word-wrap";
        const inner = document.createElement("span");
        inner.className = isEm ? "kinetic-word-inner is-em" : "kinetic-word-inner";
        inner.style.setProperty("--word-idx", wordIdx);
        inner.style.setProperty("--w-i", wordIdx);
        inner.textContent = tok;

        wordIdx++;
        mask.appendChild(inner);
        fragment.appendChild(mask);
      }
    });

    node.replaceWith(fragment);
  }

  function walk(curr) {
    const children = Array.from(curr.childNodes);
    children.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        if (child.textContent.trim().length > 0) {
          wrapNode(child, curr.tagName === "EM");
        }
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        if (child.tagName !== "BR" && !child.classList.contains("kinetic-word-wrap")) {
          walk(child);
        }
      }
    });
  }

  walk(el);
  return wordIdx;
}

function initPageWordFadeIn() {
  const blockSelectors = [
    // work.html
    ".folder-marquee-header",
    // videos.html
    ".videos-intro",
    ".video-meta",
    // contact.html
    ".contact-page-centered-wrap",
    // view-photos.html
    ".collection-hero-intro",
    // index.html
    "#folders",
    "#about",
    "#contact"
  ];

  const blocks = document.querySelectorAll(blockSelectors.join(", "));

  blocks.forEach((block) => {
    const textTargets = block.querySelectorAll(
      ".section-label, .section-heading-serif, .section-subline, .work-page-tag, .work-page-title, .work-page-lede, .folder-cat-tag, .folder-title-serif, .folder-sub-desc, .videos-tag, .videos-intro h1, .videos-lede, .video-meta span, .video-meta h2, .about-statement, .contact-title-serif, .contact-intro-text, .collection-tag, .collection-title, .collection-sub"
    );

    let wordCount = 0;
    textTargets.forEach((target) => {
      wordCount = wrapElementWords(target, wordCount);
    });

    function activateWords() {
      if (!block.classList.contains("words-popped")) {
        block.classList.add("words-popped", "section-words-active", "is-in-view");
      }
    }

    // Check if section is in or near the viewport on page open
    const rect = block.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
      // Trigger cascade immediately as page opens!
      setTimeout(activateWords, 60);
    } else {
      // Observe when scrolled into view
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              activateWords();
              observer.unobserve(block);
            }
          });
        },
        { threshold: 0.12 }
      );
      observer.observe(block);
    }
  });
}

// Global hook for dynamic updates (e.g., when switching collection in view-photos.html)
window.triggerWordEntrance = function (container) {
  if (!container) return;
  const targets = container.querySelectorAll(
    ".section-label, .collection-tag, .collection-title, .collection-sub, h1, h2, h3, p"
  );
  let count = 0;
  targets.forEach((t) => {
    t.dataset.wordsWrapped = "false";
    count = wrapElementWords(t, count);
  });
  container.classList.remove("words-popped");
  setTimeout(() => {
    container.classList.add("words-popped", "section-words-active");
  }, 40);
};

/* ================= BACK TO TOP ================= */
function initBackToTop() {
  document.querySelectorAll(".footer-back-top, a[href='#top']").forEach((btn) => {
    if (btn.dataset.backTopBound === "true") return;
    btn.dataset.backTopBound = "true";

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "smooth"
      });
      document.documentElement.scrollTo({
        top: 0,
        left: 0,
        behavior: "smooth"
      });
      if (document.body) {
        document.body.scrollTo({
          top: 0,
          left: 0,
          behavior: "smooth"
        });
      }
    });
  });
}

/* ================= CREATIVE LOGO SHUTTER CLICK FX ("CLIKZZ") ================= */
function initShutterClickFx() {
  const logos = document.querySelectorAll(".main-docking-logo, .brand-top-logo, .gallery-logo-brand");
  logos.forEach((logo) => {
    if (logo.dataset.shutterBound === "true") return;
    logo.dataset.shutterBound = "true";

    logo.addEventListener("click", (e) => {
      const wrap = logo.querySelector(".clikzz-emblem-wrap, .brand-logo-emblem-wrap") || logo;
      wrap.classList.add("shutter-clicking");
      setTimeout(() => {
        wrap.classList.remove("shutter-clicking");
      }, 360);
    });
  });
}

/* ================= VIDEO FULLSCREEN & ORIGINAL RATIO CONTROLS ================= */
function initVideoFullscreenControls() {
  const videos = document.querySelectorAll(".video-frame video");
  if (!videos.length) return;

  videos.forEach((video) => {
    // When video metadata loads, detect portrait ratio and set attribute
    function evaluateRatio() {
      if (video.videoHeight && video.videoWidth) {
        if (video.videoHeight > video.videoWidth) {
          video.closest(".video-card")?.classList.add("is-portrait");
        }
      }
    }
    video.addEventListener("loadedmetadata", evaluateRatio);
    if (video.readyState >= 1) evaluateRatio();

    // iOS / Safari native fullscreen hook
    video.addEventListener("webkitbeginfullscreen", () => {
      video.style.setProperty("object-fit", "contain", "important");
      video.style.backgroundColor = "#000000";
      video.play().catch(() => {});
    });
  });

  // Handle native browser control fullscreen button clicks
  function handleFullscreenChange() {
    const fsElement =
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement;

    if (fsElement) {
      let targetVideo = null;
      if (fsElement.tagName === "VIDEO") {
        targetVideo = fsElement;
      } else if (fsElement.querySelector) {
        targetVideo = fsElement.querySelector("video");
      }

      if (targetVideo) {
        targetVideo.style.setProperty("object-fit", "contain", "important");
        targetVideo.style.backgroundColor = "#000000";
        // Auto play on entering fullscreen
        targetVideo.play().catch((err) => {
          console.warn("Fullscreen autoplay catch:", err);
        });
      }
    }
  }

  document.addEventListener("fullscreenchange", handleFullscreenChange);
  document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
  document.addEventListener("mozfullscreenchange", handleFullscreenChange);
  document.addEventListener("MSFullscreenChange", handleFullscreenChange);
}

/* ================= IMAGE FALLBACKS (CSP-SAFE) ================= */
function initImageFallbacks() {
  document.querySelectorAll("img[data-fallback-src]").forEach((img) => {
    if (img.dataset.fallbackBound === "true") return;
    img.dataset.fallbackBound = "true";
    img.addEventListener("error", () => {
      const fallbackSrc = img.getAttribute("data-fallback-src");
      if (fallbackSrc && img.getAttribute("src") !== fallbackSrc) {
        img.setAttribute("src", fallbackSrc);
      } else {
        img.classList.add("is-load-error");
      }
    });
  });
}

/* ================= BOOTSTRAP ================= */
document.addEventListener("DOMContentLoaded", () => {
  initTiltCards();
  initFolderToggles();
  initLightbox();
  initPageWordFadeIn();
  initBackToTop();
  initShutterClickFx();
  initVideoFullscreenControls();
  initImageFallbacks();
});

// Run immediately in case script is deferred or loaded after DOMContentLoaded
initTiltCards();
initFolderToggles();
initLightbox();
initPageWordFadeIn();
initBackToTop();
initShutterClickFx();
initVideoFullscreenControls();
initImageFallbacks();



