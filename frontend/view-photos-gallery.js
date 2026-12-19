function initGallery() {
  const grid = document.getElementById("photosGrid");
  if (!grid) return;
  let activePhotoIndex = 0;

  const collections = {
    invincia: {
      tag: "EVENT 01 / LIVE MUSIC & FESTIVAL",
      title: "INVINCIA 2026",
      sub: "High-energy stage presence, neon atmosphere, roaring crowds, and celebrity guest moments.",
      photos: [
        { src: "assets/invincia/invincia-1.jpg", title: "Heartfelt Connection", sub: "Sreeleela sharing a warm heart gesture with the crowd" },
        { src: "assets/invincia/invincia-2.jpg", title: "Candid Grace", sub: "Spontaneous smile and stage elegance under spotlight" },
        { src: "assets/invincia/invincia-3.jpg", title: "Radiant Presence", sub: "Celebrity guest presence energizing the arena" },
        { src: "assets/invincia/invincia-4.jpg", title: "Neon Frequency", sub: "Dynamic motion blur zoom through magenta festival lights" },
        { src: "assets/invincia/invincia-5.jpg", title: "Motion Elegance", sub: "Dynamic shutter drag capturing stage presence and laughter" },
        { src: "assets/invincia/invincia-6.jpg", title: "Velvet Blur", sub: "Artistic motion blur under vibrant purple stage lighting" },
        { src: "assets/invincia/invincia-7.jpg", title: "Arena Echoes", sub: "Sreeleela interacting with the audience in the night air" },
        { src: "assets/invincia/invincia-8.jpg", title: "Luminescent Smile", sub: "Razor-sharp stage portrait against Presidency University backdrop" },
        { src: "assets/invincia/invincia-9.jpg", title: "Midnight Frequency", sub: "DJ silhouetted against a sharp vertical crimson laser column" },
        { src: "assets/invincia/invincia-10.jpg", title: "Light Speed Beat", sub: "Kinetic motion drag slicing through the sound booth darkness" },
        { src: "assets/invincia/invincia-11.jpg", title: "Pillars of Sound", sub: "Grand DJ deck setup flanked by glowing amber light towers" },
        { src: "assets/invincia/invincia-12.jpg", title: "Deck Monitor", sub: "Cueing up the next track under warm analog stage glow" },
        { src: "assets/invincia/invincia-13.jpg", title: "Rhythm & Headphone", sub: "Moody spotlight framing the DJ in deep concentration" },
        { src: "assets/invincia/invincia-14.jpg", title: "Silhouette in White", sub: "Monochrome stage silhouette against blazing high-contrast backlight" },
        { src: "assets/invincia/invincia-15.jpg", title: "Blue Reverberation", sub: "Live vocal performance trailing through atmospheric blue haze" },
        { src: "assets/invincia/invincia-16.jpg", title: "Scarlet Velocity", sub: "Long exposure light streaks cutting across the stage darkness" },
        { src: "assets/invincia/invincia-17.jpg", title: "Euphoric Echo", sub: "Ethereal double-motion capture of vocal ecstasy on the mainstage" },
        { src: "assets/invincia/invincia-18.jpg", title: "Monochrome Reverie", sub: "Grayscale ethereal double-exposure silhouette with microphone" },
        { src: "assets/invincia/invincia-19.jpg", title: "Blue Surge", sub: "Dynamic horizontal shutter drag of vocalist in electric blue light against stage truss" },
        { src: "assets/invincia/invincia-20.jpg", title: "Truss & Trails", sub: "Vertical motion blur trails: singer lost in performance by the light tower" },
        { src: "assets/invincia/invincia-21.jpg", title: "Raw Cadence", sub: "Intense high-definition close-up: raw vocal passion, microphone, and stage mist particles" },
        { src: "assets/invincia/invincia-22.jpg", title: "Crimson Haze", sub: "Atmospheric red haze enveloping the vocalist's stage silhouette" },
        { src: "assets/invincia/invincia-23.jpg", title: "Geometric Pulse", sub: "Illuminated neon frames and LED pillars flanking the mainstage performance" },
        { src: "assets/invincia/invincia-24.jpg", title: "Monolith Projections", sub: "Dramatic stadium light beams radiating over towering visual screens" },
        { src: "assets/invincia/invincia-25.jpg", title: "Arena Rapture", sub: "Electrifying full-arena view: monochrome giant screens commanding the crowd" },
        { src: "assets/invincia/invincia-26.jpg", title: "Monochrome Ascension", sub: "Silhouette of vocalist reaching toward the overhead beam amidst cloud visuals" },
        { src: "assets/invincia/invincia-27.jpg", title: "Cryo Surge", sub: "Towering smoke columns erupting from the stage floor in warm concert illumination" },
        { src: "assets/invincia/invincia-28.jpg", title: "Emerald Atmosphere", sub: "Atmospheric teal lighting casting deep shadows through rising stage fog" },
        { src: "assets/invincia/invincia-29.jpg", title: "Smoke & Spotlight", sub: "Ultra-sharp master portrait: live vocal power amidst plumes of smoke and radiant beams" }
      ]
    },
    portraits: {
      tag: "EDITORIAL 02 / PEOPLE & PORTRAITS",
      title: "Portraits in Stillness",
      sub: "Natural light, expressive gaze, candid human connection, and unguarded composure.",
      photos: [
        { src: "assets/portraits/media_1794279770790_7010941b.jpg?v=master", title: "Intimate Gaze", sub: "Natural light portrait with traditional jewelry" },
        { src: "assets/portraits/media_1794279770784_37dfbba0.jpg?v=master", title: "Stage Composure", sub: "Full-length candid elegance in handwoven attire" },
        { src: "assets/portraits/media_1794279770791_413df043.jpg?v=master", title: "Quiet Strength", sub: "Warm candid smile in patterned blue kurta" },
        { src: "assets/portraits/media_1794279770792_ce5bb7a3.jpg?v=master", title: "Stillness & Grace", sub: "Expressive gaze and classical bandhani drape" },
        { src: "assets/portraits/media_1794379185838_5f9a7a76.jpg?v=master", title: "Radiant Smile", sub: "Spontaneous laughter under warm spotlight" },
        { src: "assets/portraits/media_1794379185837_ebe77117.jpg?v=master", title: "Poise in Motion", sub: "Stage lighting and traditional drape" },
        { src: "assets/portraits/media_1794379185844_f298f6b0.jpg?v=master", title: "Calm & Composed", sub: "Classic green bandhani portrait" },
        { src: "assets/portraits/media_1794379185845_3d017088.jpg?v=master", title: "Serene Silence", sub: "Introspective quiet moment under soft light" },
        { src: "assets/portraits/media_1794388620883_cf949b64.jpg?v=master", title: "Expressive Rhythm", sub: "Graceful gesture and candid gaze under stage spotlight" },
        { src: "assets/portraits/media_1794388620883_71ab444f.jpg?v=master", title: "Gentle Glance", sub: "Warm eye contact and subtle poise in peach drape" },
        { src: "assets/portraits/media_1794388620884_43e4b08c.jpg?v=master", title: "Laughter in Bloom", sub: "Uninhibited joyous smile capturing pure celebratory spirit" },
        { src: "assets/portraits/media_1794388620889_8277b879.jpg?v=master", title: "Heritage Elegance", sub: "Ornate traditional lehenga, maang tikka, and poised drape" }
      ]
    },
    automotive: {
      tag: "MACHINES 03 / MOTION & FORM",
      title: "Automotive Dynamics",
      sub: "Aerodynamic silhouettes, engineered metal curves, race tracks, and moving metal reflections.",
      photos: [
        { src: "assets/automotive/automotive-1.jpg?v=master", title: "Lucifer Stance", sub: "Widebody split-tone Honda with raised dihedral butterfly doors" },
        { src: "assets/automotive/automotive-2.jpg?v=master", title: "Tarmac Standoff", sub: "Tuned VW Polo GTI alongside widebody Honda in open-air car meet" },
        { src: "assets/automotive/automotive-3.jpg?v=master", title: "Cockpit Cockade", sub: "Custom quick-release steering wheel over slammed hood contour" },
        { src: "assets/automotive/automotive-4.jpg?v=master", title: "Autobot Chrome", sub: "Metallic Autobot crest on deep metallic cobalt blue paintwork" }
      ]
    },
    "kal-utsav": {
      tag: "EVENT 04 / CULTURAL & FESTIVAL",
      title: "KAL-Utsav",
      sub: "Vibrant cultural tapestries, traditional folk dances, spirited Garba rhythms, and kaleidoscopic festivities.",
      photos: [
        { src: "assets/kal-utsav/kal-utsav-1.jpg", title: "Colors of Heritage", sub: "Grand stage celebration and folk unity" },
        { src: "assets/kal-utsav/kal-utsav-2.jpg", title: "Kasavu Grace", sub: "Traditional Kerala stage ensemble" },
        { src: "assets/kal-utsav/kal-utsav-3.jpg", title: "Rhythms of the North", sub: "Uttarakhand & Punjab folk performance" },
        { src: "assets/kal-utsav/kal-utsav-4.jpg", title: "Dandiya Raas", sub: "Dynamic twirls and rhythmic sticks" },
        { src: "assets/kal-utsav/kal-utsav-5.jpg", title: "Festival Glow", sub: "Candid smiles in vibrant attire" },
        { src: "assets/kal-utsav/kal-utsav-6.jpg", title: "Dandiya Raas Beats", sub: "Rajasthan & Gujarat festive choreography" },
        { src: "assets/kal-utsav/kal-utsav-7.jpg", title: "Rhythm in Trance", sub: "Expressive Dandiya performance in sync" },
        { src: "assets/kal-utsav/kal-utsav-8.jpg", title: "Kathakali Expression", sub: "Classical Kerala mudra & facial paccha art" },
        { src: "assets/kal-utsav/kal-utsav-9.jpg", title: "Radha Krishna Persona", sub: "Mythological portrayal with flute & mukut" },
        { src: "assets/kal-utsav/kal-utsav-10.jpg", title: "Festival Patrons", sub: "Honored guests and celebration gathering" },
        { src: "assets/kal-utsav/kal-utsav-11.jpg", title: "Crowd Euphoria", sub: "High-spirited festive energy and peace signs" },
        { src: "assets/kal-utsav/kal-utsav-12.jpg", title: "Moments in the Crowd", sub: "Vibrant ethnic elegance in the festival throng" },
        { src: "assets/kal-utsav/kal-utsav-13.jpg", title: "Barricade Joy", sub: "Thumbs up and festival glow by the stage" },
        { src: "assets/kal-utsav/kal-utsav-14.jpg", title: "Cultural Duet", sub: "Traditional weaves, gajra, and shared smiles" },
        { src: "assets/kal-utsav/kal-utsav-15.jpg", title: "Evening Festival Lights", sub: "Warm bokeh and cheerful crowd smiles" },
        { src: "assets/kal-utsav/kal-utsav-16.jpg", title: "The Arena Audience", sub: "Captivated onlookers under festoon lights" },
        { src: "assets/kal-utsav/kal-utsav-17.jpg", title: "Confetti Coronation", sub: "Epic stage presence in a storm of colors" },
        { src: "assets/kal-utsav/kal-utsav-18.jpg", title: "Yakshagana Intensity", sub: "Dramatic theatrical expression and ornate crown" },
        { src: "assets/kal-utsav/kal-utsav-19.jpg", title: "Namaskara Cadence", sub: "Synchronized folk devotion and traditional ensemble" },
        { src: "assets/kal-utsav/kal-utsav-20.jpg", title: "Rhythm & Spin", sub: "Expressive classical mudra in crimson silk" },
        { src: "assets/kal-utsav/kal-utsav-21.jpg", title: "Petals & Pixels", sub: "Capturing the flower shower on camera" },
        { src: "assets/kal-utsav/kal-utsav-22.jpg", title: "Pili Vesha Ferocity", sub: "Traditional coastal Karnataka tiger dance performer" },
        { src: "assets/kal-utsav/kal-utsav-23.jpg", title: "Radiant Joy", sub: "Celebratory classical dance on the main stage" },
        { src: "assets/kal-utsav/kal-utsav-24.jpg", title: "Sacred Flower Offering", sub: "Grand ritual folk dance with floral shrine" },
        { src: "assets/kal-utsav/kal-utsav-25.jpg", title: "Pink Horizon", sub: "Audience framing the festival stage under glowing magenta lights" },
        { src: "assets/kal-utsav/kal-utsav-26.jpg", title: "Framed in Bokeh", sub: "Capturing the live performance through rings of festival light" },
        { src: "assets/kal-utsav/kal-utsav-27.jpg", title: "Stage Herald", sub: "Yakshagana entrance against the KAL-UTSAV backdrop" },
        { src: "assets/kal-utsav/kal-utsav-28.jpg", title: "Mandala Fire Dance", sub: "Fierce expression and ornate regalia in a flurry of confetti" },
        { src: "assets/kal-utsav/kal-utsav-29.jpg", title: "Durga Mahishasuramardini", sub: "Dramatic West Bengal & Odisha folk performance portraying triumph over evil" }
      ]
    }
  };

  // Backwards-compatibility alias for hash links
  collections.night = collections["kal-utsav"];

  function updateShelf() {
    const cards = Array.from(grid.querySelectorAll(".collection-photo-item"));
    if (!cards.length) return;
    if (activePhotoIndex >= cards.length) activePhotoIndex = 0;

    if (grid.classList.contains("is-invincia-collection")) {
      cards.forEach((card) => {
        card.style.removeProperty("--shelf-x");
        card.style.removeProperty("--shelf-y");
        card.style.removeProperty("--shelf-r");
        card.style.removeProperty("--shelf-scale");
        card.style.removeProperty("--shelf-z");
        card.style.removeProperty("opacity");
        card.classList.remove("is-active");
      });
      return;
    }

    cards.forEach((card, index) => {
      const offset = index - activePhotoIndex;
      const absOffset = Math.abs(offset);
      const spacing = window.innerWidth <= 768 ? 116 : 190;
      const x = offset * spacing;
      const y = absOffset === 0 ? -10 : 22 + absOffset * 8;
      const rotation = Math.max(-24, Math.min(24, offset * 10));
      const scale = absOffset === 0 ? 1.04 : Math.max(.82, 1 - absOffset * .07);

      card.style.setProperty("--shelf-x", `${x}px`);
      card.style.setProperty("--shelf-y", `${y}px`);
      card.style.setProperty("--shelf-r", `${rotation}deg`);
      card.style.setProperty("--shelf-scale", scale.toFixed(3));
      card.style.setProperty("--shelf-z", String(20 - absOffset));
      card.style.opacity = absOffset > 3 ? "0" : String(Math.max(.42, 1 - absOffset * .15));
      card.classList.toggle("is-active", absOffset === 0);
    });
  }

  function goShelfStep(direction) {
    const cards = grid.querySelectorAll(".collection-photo-item");
    if (!cards.length) return;
    activePhotoIndex = (activePhotoIndex + direction + cards.length) % cards.length;
    updateShelf();
  }

  function loadCollection(slug) {
    const selected = collections[slug] || collections.invincia;
    const isEditorialGrid = slug === "invincia" || slug === "kal-utsav" || slug === "night" || slug === "portraits" || slug === "automotive";
    grid.classList.toggle("is-invincia-collection", isEditorialGrid);
    grid.parentElement.classList.toggle("is-invincia-collection", isEditorialGrid);
    activePhotoIndex = 0;
    document.getElementById("folderCategoryTag").textContent = selected.tag;
    document.getElementById("folderTitleHeading").textContent = selected.title;
    document.getElementById("folderDesc").textContent = selected.sub;

    // Update active pill
    document.querySelectorAll(".collection-pill").forEach(p => {
      if (p.getAttribute("data-col") === slug) {
        p.classList.add("is-active");
      } else {
        p.classList.remove("is-active");
      }
    });

    // Set portrait / landscape aspect ratio mode
    if (slug === "portraits") {
      grid.classList.add("is-portraits-collection");
      grid.classList.remove("is-automotive-collection");
    } else if (slug === "automotive") {
      grid.classList.add("is-automotive-collection");
      grid.classList.remove("is-portraits-collection");
    } else {
      grid.classList.remove("is-portraits-collection");
      grid.classList.remove("is-automotive-collection");
    }

    // Render clean photo cards
    grid.innerHTML = "";
    selected.photos.forEach((photo, idx) => {
      const item = document.createElement("div");
      const isWideSpan = idx % 7 === 1 || idx % 7 === 4;
      item.className = isWideSpan ? "collection-photo-item is-wide-span" : "collection-photo-item";
      item.style.setProperty("--photo-stagger", `${grid.children.length * 75}ms`);
      item.addEventListener("click", () => {
        const cardIndex = Array.from(grid.querySelectorAll(".collection-photo-item")).indexOf(item);
        if (!grid.classList.contains("is-invincia-collection") && cardIndex !== activePhotoIndex) {
          activePhotoIndex = cardIndex;
          updateShelf();
          return;
        }
        if (window.__portfolioLightbox && typeof window.__portfolioLightbox.openPhoto === "function") {
          window.__portfolioLightbox.openPhoto(item.querySelector("img"));
        }
      });
      const escapeHtml = (val) => String(val ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
      const eagerAttr = idx < 4 ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
      item.innerHTML = `
        <div class="collection-photo-media">
          <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.title)}" ${eagerAttr} decoding="async" />
        </div>
        <div class="collection-photo-meta">
          <h4>${escapeHtml(photo.title)}</h4>
          <span>${escapeHtml(photo.sub)}</span>
        </div>
      `;
      grid.appendChild(item);
    });

    updateShelf();

    // Trigger kinetic word fade-in one by one for collection header
    if (!document.documentElement.hasAttribute("data-invincia-intro") && typeof window.triggerWordEntrance === "function") {
      window.triggerWordEntrance(document.querySelector(".collection-hero-intro"));
    }

    // Re-bind lightbox
    if (typeof initLightbox === "function") {
      initLightbox();
    }
  }

  // Read hash from URL
  function handleHash() {
    const raw = window.location.hash.replace("#", "").trim();
    const hash = raw && collections[raw] ? raw : "automotive";
    loadCollection(hash);
  }

  // Add click listeners to pills to guarantee instant response
  document.querySelectorAll(".collection-pill").forEach(pill => {
    pill.addEventListener("click", (e) => {
      const targetSlug = pill.getAttribute("data-col");
      if (targetSlug && collections[targetSlug]) {
        loadCollection(targetSlug);
      }
    });
  });

  document.querySelector("[data-shelf-prev]")?.addEventListener("click", () => goShelfStep(-1));
  document.querySelector("[data-shelf-next]")?.addEventListener("click", () => goShelfStep(1));
  window.addEventListener("resize", updateShelf);

  window.addEventListener("hashchange", handleHash);
  handleHash();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initGallery);
} else {
  initGallery();
}

document.addEventListener("DOMContentLoaded", () => {
  if (typeof initLightbox === "function") initLightbox();
});
