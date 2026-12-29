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
        // Landscape
        { src: "assets/invincia/invincia-8.jpg", title: "Luminescent Smile", sub: "Razor-sharp stage portrait against Presidency University backdrop" },
        { src: "assets/invincia/invincia-11.jpg", title: "Pillars of Sound", sub: "Grand DJ deck setup flanked by glowing amber light towers" },
        { src: "assets/invincia/invincia-12.jpg", title: "Deck Monitor", sub: "Cueing up the next track under warm analog stage glow" },
        { src: "assets/invincia/invincia-14.jpg", title: "Silhouette in White", sub: "Monochrome stage silhouette against blazing high-contrast backlight" },
        { src: "assets/invincia/invincia-17.jpg", title: "Euphoric Echo", sub: "Ethereal double-motion capture of vocal ecstasy on the mainstage" },
        { src: "assets/invincia/invincia-18.jpg", title: "Monochrome Reverie", sub: "Grayscale ethereal double-exposure silhouette with microphone" },
        { src: "assets/invincia/invincia-19.jpg", title: "Blue Surge", sub: "Dynamic horizontal shutter drag of vocalist in electric blue light against stage truss" },
        { src: "assets/invincia/invincia-22.jpg", title: "Crimson Haze", sub: "Atmospheric red haze enveloping the vocalist's stage silhouette" },
        { src: "assets/invincia/invincia-23.jpg", title: "Geometric Pulse", sub: "Illuminated neon frames and LED pillars flanking the mainstage performance" },
        { src: "assets/invincia/invincia-24.jpg", title: "Monolith Projections", sub: "Dramatic stadium light beams radiating over towering visual screens" },
        { src: "assets/invincia/invincia-25.jpg", title: "Arena Rapture", sub: "Electrifying full-arena view: monochrome giant screens commanding the crowd" },
        { src: "assets/invincia/invincia-26.jpg", title: "Monochrome Ascension", sub: "Silhouette of vocalist reaching toward the overhead beam amidst cloud visuals" },
        { src: "assets/invincia/invincia-27.jpg", title: "Cryo Surge", sub: "Towering smoke columns erupting from the stage floor in warm concert illumination" },
        { src: "assets/invincia/invincia-28.jpg", title: "Emerald Atmosphere", sub: "Atmospheric teal lighting casting deep shadows through rising stage fog" },
        { src: "assets/invincia/invincia-29.jpg", title: "Smoke & Spotlight", sub: "Ultra-sharp master portrait: live vocal power amidst plumes of smoke and radiant beams" },

        // Portrait
        { src: "assets/invincia/invincia-1.jpg", title: "Heartfelt Connection", sub: "Sreeleela sharing a warm heart gesture with the crowd" },
        { src: "assets/invincia/invincia-2.jpg", title: "Candid Grace", sub: "Spontaneous smile and stage elegance under spotlight" },
        { src: "assets/invincia/invincia-3.jpg", title: "Radiant Presence", sub: "Celebrity guest presence energizing the arena" },
        { src: "assets/invincia/invincia-4.jpg", title: "Neon Frequency", sub: "Dynamic motion blur zoom through magenta festival lights" },
        { src: "assets/invincia/invincia-5.jpg", title: "Motion Elegance", sub: "Dynamic shutter drag capturing stage presence and laughter" },
        { src: "assets/invincia/invincia-6.jpg", title: "Velvet Blur", sub: "Artistic motion blur under vibrant purple stage lighting" },
        { src: "assets/invincia/invincia-7.jpg", title: "Arena Echoes", sub: "Sreeleela interacting with the audience in the night air" },
        { src: "assets/invincia/invincia-9.jpg", title: "Midnight Frequency", sub: "DJ silhouetted against a sharp vertical crimson laser column" },
        { src: "assets/invincia/invincia-10.jpg", title: "Light Speed Beat", sub: "Kinetic motion drag slicing through the sound booth darkness" },
        { src: "assets/invincia/invincia-13.jpg", title: "Rhythm & Headphone", sub: "Moody spotlight framing the DJ in deep concentration" },
        { src: "assets/invincia/invincia-15.jpg", title: "Blue Reverberation", sub: "Live vocal performance trailing through atmospheric blue haze" },
        { src: "assets/invincia/invincia-16.jpg", title: "Scarlet Velocity", sub: "Long exposure light streaks cutting across the stage darkness" },
        { src: "assets/invincia/invincia-20.jpg", title: "Truss & Trails", sub: "Vertical motion blur trails: singer lost in performance by the light tower" },
        { src: "assets/invincia/invincia-21.jpg", title: "Raw Cadence", sub: "Intense high-definition close-up: raw vocal passion, microphone, and stage mist particles" }
      ]
    },
    portraits: {
      tag: "EDITORIAL 02 / PEOPLE & PORTRAITS",
      title: "Portraits in Stillness",
      sub: "Natural light, expressive gaze, candid human connection, and unguarded composure.",
      photos: [
        // Series 1: Garden Walkway (Full-length & candid poses)
        { src: "assets/portraits/portrait-garden-7.jpg", title: "Relaxed Stride", sub: "Full-length natural light portrait in the garden" },
        { src: "assets/portraits/portrait-garden-12.jpg", title: "Joyful Walk", sub: "Full-length laughing portrait under tree canopy" },
        { src: "assets/portraits/portrait-garden-11.jpg", title: "Soft Breeze", sub: "Natural smile and candid gesture along the path" },
        { src: "assets/portraits/portrait-garden-5.jpg", title: "Playful Pout", sub: "Candid outdoor gesture beneath the canopy" },
        { src: "assets/portraits/portrait-garden-6.jpg", title: "Sunlit Smile", sub: "Warm candid portrait on the shaded walkway" },

        // Series 2: Canopy Close-Ups & Tote Portraits
        { src: "assets/portraits/portrait-garden-1.jpg", title: "Garden Poise", sub: "Natural light portrait under tree canopy" },
        { src: "assets/portraits/portrait-garden-13.jpg", title: "Sideways Glance", sub: "Natural light portrait holding shoulder bag beneath the trees" },
        { src: "assets/portraits/portrait-garden-15.jpg", title: "Peaceful Moment", sub: "Soft closed-eyes portrait under shaded canopy" },
        { src: "assets/portraits/portrait-garden-9.jpg", title: "Framed in Leaves", sub: "Soft candid glance seen through green foliage" },

        // Series 3: Courtyard Stairs & Architecture
        { src: "assets/portraits/portrait-garden-14.jpg", title: "Quiet Steps", sub: "Full-length architectural portrait looking down on the stairs" },
        { src: "assets/portraits/portrait-garden-16.jpg", title: "Stairway Poise", sub: "Full-length composed gaze on the sunlit steps" },
        { src: "assets/portraits/portrait-garden-17.jpg", title: "Column Pause", sub: "Full-length portrait framed by architectural columns" },
        { src: "assets/portraits/portrait-garden-18.jpg", title: "Mid-Stride", sub: "Candid walking portrait across the courtyard steps" },
        { src: "assets/portraits/portrait-garden-20.jpg", title: "Downward Step", sub: "Candid full-length stride along the stone stairs" },

        // Series 4: Traditional & Stage Portraits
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
        { src: "assets/portraits/media_1794388620889_8277b879.jpg?v=master", title: "Heritage Elegance", sub: "Ornate traditional lehenga, maang tikka, and poised drape" },

        // Series 5: Festival Lights & Night Street (2:3 vertical)
        { src: "assets/portraits/portrait-night-13.jpg", title: "Festival Lights", sub: "Standing street portrait under cascading golden fairy lights" },
        { src: "assets/portraits/portrait-night-19.jpg", title: "Lights & Melody", sub: "Quiet phone moment beneath warm cascading street lights" },
        { src: "assets/portraits/portrait-night-20.jpg", title: "Golden Canopy", sub: "Twilight side profile in front of the illuminated pavilion" },
        { src: "assets/portraits/portrait-night-21.jpg", title: "Evening Tune", sub: "Candid film grain portrait adjusting earphones under fairy lights" },
        { src: "assets/portraits/portrait-night-9.jpg", title: "Railing Rest", sub: "Warm night portrait leaning over a yellow street barricade" },
        { src: "assets/portraits/portrait-night-17.jpg", title: "Streetlight Calm", sub: "Direct night portrait resting against yellow barricade" },
        { src: "assets/portraits/portrait-night-18.jpg", title: "Amidst the Crowd", sub: "Candid close-up surrounded by evening festivalgoers" },

        // Series 6: Late-Night Shutters & Film Grain (2:3 vertical — 4 rows of 3)
        { src: "assets/portraits/portrait-night-11.jpg", title: "Shutter Glance", sub: "Standing film grain portrait against weathered metal shutters" },
        { src: "assets/portraits/portrait-night-12.jpg", title: "Low-Light Still", sub: "Moody flash-lit side glance beneath the evening shadows" },
        { src: "assets/portraits/portrait-night-1.jpg", title: "After Hours", sub: "Moody flash-lit candid portrait with wired earphones" },
        { src: "assets/portraits/portrait-night-2.jpg", title: "Quiet Pause", sub: "Side glance against metal shutters in low light" },
        { src: "assets/portraits/portrait-night-3.jpg", title: "Tilted Frame", sub: "Angled late-night film grain portrait" },
        { src: "assets/portraits/portrait-night-4.jpg", title: "Still Gaze", sub: "Direct candid expression in gritty night grain" },
        { src: "assets/portraits/portrait-night-6.jpg", title: "Passing Crowd", sub: "Motion and flash-lit stillness on the evening sidewalk" },
        { src: "assets/portraits/portrait-night-7.jpg", title: "Late Scroll", sub: "Close-up film grain portrait illuminated by warm street flash" },
        { src: "assets/portraits/portrait-night-8.jpg", title: "Yellow Curb", sub: "Unposed night portrait seated beside shuttered storefronts" },
        { src: "assets/portraits/portrait-night-14.jpg", title: "Evening Check-In", sub: "Seated street portrait reading phone beneath closed shutters" },
        { src: "assets/portraits/portrait-night-15.jpg", title: "Quiet Sidewalk", sub: "Candid side glance with earphones along the yellow curb" },
        { src: "assets/portraits/portrait-night-16.jpg", title: "Night Stillness", sub: "Unposed flash portrait resting on the evening curb" },

        // Series 7: Alternate Ratio Frames (Landscape 3:2 & Tall 9:16)
        { src: "assets/portraits/portrait-night-10.jpg", title: "Golden Bokeh", sub: "Soft smile framed by glowing festive street lights" },
        { src: "assets/portraits/portrait-night-5.jpg", title: "Curbside Quiet", sub: "Seated candid portrait beneath closed shutters at night" }
      ]
    },
    automotive: {
      tag: "MACHINES 03 / MOTION & FORM",
      title: "Automotive Dynamics",
      sub: "Aerodynamic silhouettes, engineered metal curves, race tracks, and moving metal reflections.",
      photos: [
        // Landscape 3:2 (5 balanced rows of 3)
        { src: "assets/automotive/automotive-1.jpg?v=master", title: "Lucifer Stance", sub: "Widebody split-tone Honda with raised dihedral butterfly doors" },
        { src: "assets/automotive/automotive-2.jpg?v=master", title: "Tarmac Standoff", sub: "Tuned VW Polo GTI alongside widebody Honda in open-air car meet" },
        { src: "assets/automotive/automotive-3.jpg?v=master", title: "Cockpit Cockade", sub: "Custom quick-release steering wheel over slammed hood contour" },
        { src: "assets/automotive/automotive-4.jpg?v=master", title: "Autobot Chrome", sub: "Metallic Autobot crest on deep metallic cobalt blue paintwork" },
        { src: "assets/automotive/automotive-6.jpg", title: "Trackside Crowd", sub: "Enthusiasts lined along the barricade taking in the show" },
        { src: "assets/automotive/automotive-8.jpg", title: "Night Fury", sub: "Slammed silver Suzuki front end with custom projector headlights" },
        { src: "assets/automotive/automotive-9.jpg", title: "Midnight Club", sub: "Windshield decal and reflection detail at dusk" },
        { src: "assets/automotive/automotive-10.jpg", title: "Gear 5 Livery", sub: "Custom anime wrap across deep magenta sedan body" },
        { src: "assets/automotive/automotive-17.jpg", title: "Z-Custom Glass", sub: "Minimal rear-window decal reflecting clouds at golden hour" },
        { src: "assets/automotive/automotive-23.jpg", title: "Rider & Crowd", sub: "Moto-vlogger and cosplayer rolling past cheering spectators" },
        { src: "assets/automotive/automotive-26.jpg", title: "Takashi 07", sub: "Blue-and-black graphic wrap Civic with deep-dish five-spoke wheels" },
        { src: "assets/automotive/automotive-29.jpg", title: "Mugen K-Series", sub: "Honda red valve cover, Skunk2 Ultra intake, and Z-Customs plaque" },
        { src: "assets/automotive/automotive-11.jpg", title: "Lucifer Ignited", sub: "Widebody blue build throwing dual exhaust flames" },
        { src: "assets/automotive/automotive-12.jpg", title: "Lucifer Rear", sub: "Slammed camber, butterfly doors, and custom trunk setup" },
        { src: "assets/automotive/automotive-25.jpg", title: "FlashTorque Flame", sub: "White wing Civic shooting flames past packed spectator barricade" },

        // Portrait 4:5 → 2:3 (vertical frames)
        { src: "assets/automotive/automotive-18.jpg", title: "Rays Tuck", sub: "Deep-dish mesh wheel with purple lugs tucked under pink-to-white fade" },
        { src: "assets/automotive/automotive-13.jpg", title: "Dream Big Close-Up", sub: "Tight frame of custom quarter-window typography" },
        { src: "assets/automotive/automotive-7.jpg", title: "Mandala & Metallic", sub: "Custom trunk-popped builds with mandala livery and purple pearl paint" },
        { src: "assets/automotive/automotive-14.jpg", title: "Wrench Shifter", sub: "Custom drop-forged adjustable wrench shift lever" },
        { src: "assets/automotive/automotive-15.jpg", title: "Prestige Dish", sub: "Deep-dish mesh wheel tucked under gloss black fender" },
        { src: "assets/automotive/automotive-16.jpg", title: "Lavender Quarter", sub: "Quarter-window decal framed against lilac pearl paintwork" },
        { src: "assets/automotive/automotive-19.jpg", title: "For Paul", sub: "Tribute decal on rear quarter glass with subtle chrome trim" },
        { src: "assets/automotive/automotive-20.jpg", title: "Slammed Fade", sub: "Rear quarter profile showing bagged fitment and pearl gradient paint" },
        { src: "assets/automotive/automotive-21.jpg", title: "Civic Backfire", sub: "Close-up of white wing sedan erupting in bright orange exhaust flame" },
        { src: "assets/automotive/automotive-22.jpg", title: "Flame Roll", sub: "Wide rear profile of white Civic throwing massive gravel-lit flames" },
        { src: "assets/automotive/automotive-24.jpg", title: "Mandala Stance", sub: "Hand-drawn bronze mandala wrap paired with white five-spoke wheels" },
        { src: "assets/automotive/automotive-27.jpg", title: "Lucifer Wing", sub: "Rear profile with GT wing, Batman badge, and dual exhaust tips" },
        { src: "assets/automotive/automotive-28.jpg", title: "Auto Show Feature", sub: "Stance and lighting detail captured at an open-air auto show" },

        // Panoramic Banner
        { src: "assets/automotive/automotive-5.jpg", title: "Z-Customs Bay", sub: "Exposed purple engine bay and custom strut bar detail" }
      ]
    },
    "kal-utsav": {
      tag: "EVENT 04 / CULTURAL & FESTIVAL",
      title: "KAL-Utsav",
      sub: "Vibrant cultural tapestries, traditional folk dances, spirited Garba rhythms, and kaleidoscopic festivities.",
      photos: [
        // Landscape
        { src: "assets/kal-utsav/kal-utsav-1.jpg", title: "Colors of Heritage", sub: "Grand stage celebration and folk unity" },
        { src: "assets/kal-utsav/kal-utsav-2.jpg", title: "Kasavu Grace", sub: "Traditional Kerala stage ensemble" },
        { src: "assets/kal-utsav/kal-utsav-5.jpg", title: "Festival Glow", sub: "Candid smiles in vibrant attire" },
        { src: "assets/kal-utsav/kal-utsav-6.jpg", title: "Dandiya Raas Beats", sub: "Rajasthan & Gujarat festive choreography" },
        { src: "assets/kal-utsav/kal-utsav-7.jpg", title: "Rhythm in Trance", sub: "Expressive Dandiya performance in sync" },
        { src: "assets/kal-utsav/kal-utsav-8.jpg", title: "Kathakali Expression", sub: "Classical Kerala mudra & facial paccha art" },
        { src: "assets/kal-utsav/kal-utsav-10.jpg", title: "Festival Patrons", sub: "Honored guests and celebration gathering" },
        { src: "assets/kal-utsav/kal-utsav-12.jpg", title: "Moments in the Crowd", sub: "Vibrant ethnic elegance in the festival throng" },
        { src: "assets/kal-utsav/kal-utsav-13.jpg", title: "Barricade Joy", sub: "Thumbs up and festival glow by the stage" },
        { src: "assets/kal-utsav/kal-utsav-16.jpg", title: "The Arena Audience", sub: "Captivated onlookers under festoon lights" },
        { src: "assets/kal-utsav/kal-utsav-19.jpg", title: "Namaskara Cadence", sub: "Synchronized folk devotion and traditional ensemble" },
        { src: "assets/kal-utsav/kal-utsav-15.jpg", title: "Evening Festival Lights", sub: "Warm bokeh and cheerful crowd smiles" },
        { src: "assets/kal-utsav/kal-utsav-17.jpg", title: "Confetti Coronation", sub: "Epic stage presence in a storm of colors" },
        { src: "assets/kal-utsav/kal-utsav-26.jpg", title: "Framed in Bokeh", sub: "Capturing the live performance through rings of festival light" },

        // Portrait
        { src: "assets/kal-utsav/kal-utsav-11.jpg", title: "Crowd Euphoria", sub: "High-spirited festive energy and peace signs" },
        { src: "assets/kal-utsav/kal-utsav-25.jpg", title: "Pink Horizon", sub: "Audience framing the festival stage under glowing magenta lights" },
        { src: "assets/kal-utsav/kal-utsav-27.jpg", title: "Stage Herald", sub: "Yakshagana entrance against the KAL-UTSAV backdrop" },
        { src: "assets/kal-utsav/kal-utsav-3.jpg", title: "Rhythms of the North", sub: "Uttarakhand & Punjab folk performance" },
        { src: "assets/kal-utsav/kal-utsav-4.jpg", title: "Dandiya Raas", sub: "Dynamic twirls and rhythmic sticks" },
        { src: "assets/kal-utsav/kal-utsav-9.jpg", title: "Radha Krishna Persona", sub: "Mythological portrayal with flute & mukut" },
        { src: "assets/kal-utsav/kal-utsav-14.jpg", title: "Cultural Duet", sub: "Traditional weaves, gajra, and shared smiles" },
        { src: "assets/kal-utsav/kal-utsav-18.jpg", title: "Yakshagana Intensity", sub: "Dramatic theatrical expression and ornate crown" },
        { src: "assets/kal-utsav/kal-utsav-20.jpg", title: "Rhythm & Spin", sub: "Expressive classical mudra in crimson silk" },
        { src: "assets/kal-utsav/kal-utsav-21.jpg", title: "Petals & Pixels", sub: "Capturing the flower shower on camera" },
        { src: "assets/kal-utsav/kal-utsav-22.jpg", title: "Pili Vesha Ferocity", sub: "Traditional coastal Karnataka tiger dance performer" },
        { src: "assets/kal-utsav/kal-utsav-23.jpg", title: "Radiant Joy", sub: "Celebratory classical dance on the main stage" },
        { src: "assets/kal-utsav/kal-utsav-24.jpg", title: "Sacred Flower Offering", sub: "Grand ritual folk dance with floral shrine" },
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
      item.setAttribute("tabindex", "0");
      item.setAttribute("role", "button");
      item.setAttribute("aria-label", `${photo.title} — ${photo.sub}`);
      item.style.setProperty("--photo-stagger", `${grid.children.length * 75}ms`);
      item.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          item.click();
        }
      });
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
        <div class="collection-photo-media" data-fallback-label="Image unavailable">
          <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.title)}" ${eagerAttr} decoding="async" />
        </div>
        <div class="collection-photo-meta">
          <h4>${escapeHtml(photo.title)}</h4>
          <span>${escapeHtml(photo.sub)}</span>
        </div>
      `;
      const imgEl = item.querySelector("img");
      if (imgEl) {
        imgEl.addEventListener("error", () => {
          item.classList.add("is-load-error");
        }, { once: true });
      }
      grid.appendChild(item);
    });

    updateShelf();

    // Trigger kinetic word fade-in one by one for collection header
    if (!document.documentElement.hasAttribute("data-invincia-intro") && typeof window.triggerWordEntrance === "function") {
      window.triggerWordEntrance(document.querySelector(".collection-hero-intro"));
    }

    // Per-gallery SEO & Open Graph tags
    const seoTitle = `${selected.title} — CLKZZZ Photography Archive`;
    const seoDesc = `${selected.sub} Photographed by Lohith M (CLKZZZ). Based in India. Available for travel.`;
    document.title = seoTitle;
    const setMeta = (selector, val) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute("content", val);
    };
    setMeta('meta[name="description"]', seoDesc);
    setMeta('meta[property="og:title"]', seoTitle);
    setMeta('meta[property="og:description"]', seoDesc);
    if (selected.photos[0]?.src) {
      setMeta('meta[property="og:image"]', selected.photos[0].src.split("?")[0]);
    }

    window.scrollTo({ top: 0, behavior: "auto" });

    // Re-bind lightbox
    if (typeof initLightbox === "function") {
      initLightbox();
    }
  }

  function resolveSlug() {
    const pathMatch = window.location.pathname.match(/^\/work\/([^/]+)\/?$/i);
    if (pathMatch) {
      return pathMatch[1].toLowerCase();
    }
    const rawHash = window.location.hash.replace("#", "").trim().toLowerCase();
    return rawHash || "automotive";
  }

  // Read route path or hash from URL; unknown slugs show 404
  function handleRoute() {
    const slug = resolveSlug();
    if (!collections[slug]) {
      window.location.replace("/404.html");
      return;
    }
    loadCollection(slug);
  }

  // Add click listeners to pills to guarantee instant response
  document.querySelectorAll(".collection-pill").forEach(pill => {
    pill.addEventListener("click", (e) => {
      const targetSlug = pill.getAttribute("data-col");
      if (targetSlug && collections[targetSlug]) {
        e.preventDefault();
        if (window.location.pathname.startsWith("/work/")) {
          window.history.pushState(null, "", `/work/${targetSlug}`);
        } else {
          window.location.hash = `#${targetSlug}`;
        }
        loadCollection(targetSlug);
      }
    });
  });

  document.querySelector("[data-shelf-prev]")?.addEventListener("click", () => goShelfStep(-1));
  document.querySelector("[data-shelf-next]")?.addEventListener("click", () => goShelfStep(1));
  window.addEventListener("resize", updateShelf);

  window.addEventListener("hashchange", handleRoute);
  window.addEventListener("popstate", handleRoute);
  handleRoute();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initGallery);
} else {
  initGallery();
}

document.addEventListener("DOMContentLoaded", () => {
  if (typeof initLightbox === "function") initLightbox();
});
