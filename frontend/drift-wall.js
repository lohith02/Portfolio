/**
 * DriftWall Vanilla Engine
 * Native high-performance reproduction of the <DriftWall /> component from React Bits
 * Supports identical props, 3D perspective transforms, physics, and tile interactions.
 */

(function (global) {
  'use strict';

  const DEFAULT_DEMO_IDS = [1015, 1025, 1039, 1043, 1044, 1050, 1062, 1069, 1074, 1080, 1084, 106, 110, 133, 164];
  const DEFAULT_ITEMS = DEFAULT_DEMO_IDS.map((id, i) => ({
    image: `https://picsum.photos/id/${id}/600/400`,
    title: `Tile ${i + 1}`,
    href: undefined
  }));

  // Curated Clikzz Archive Collection matching the Work Page
  const PORTFOLIO_ITEMS = [
    { image: 'assets/invincia/invincia-1.jpg', title: 'Heartfelt Connection &bull; INVINCIA 2026', href: 'view-photos.html#invincia' },
    { image: 'assets/portraits/media_1794279770790_7010941b.jpg', title: 'Intimate Gaze &bull; PORTRAITS', href: 'view-photos.html#portraits' },
    { image: 'assets/automotive/automotive-1.jpg', title: 'Lucifer Stance &bull; AUTOMOTIVE DYNAMICS', href: 'view-photos.html#automotive' },
    { image: 'assets/kal-utsav/kal-utsav-8.jpg', title: 'Kathakali Expression &bull; KAL-UTSAV', href: 'view-photos.html#kal-utsav' },
    { image: 'assets/invincia/invincia-3.jpg', title: 'Radiant Presence &bull; INVINCIA 2026', href: 'view-photos.html#invincia' },
    { image: 'assets/portraits/media_1794279770791_413df043.jpg', title: 'Quiet Strength &bull; PORTRAITS', href: 'view-photos.html#portraits' },
    { image: 'assets/automotive/automotive-2.jpg', title: 'Tarmac Standoff &bull; AUTOMOTIVE DYNAMICS', href: 'view-photos.html#automotive' },
    { image: 'assets/kal-utsav/kal-utsav-1.jpg', title: 'Colors of Heritage &bull; KAL-UTSAV', href: 'view-photos.html#kal-utsav' },
    { image: 'assets/invincia/invincia-9.jpg', title: 'Midnight Frequency &bull; INVINCIA 2026', href: 'view-photos.html#invincia' },
    { image: 'assets/portraits/media_1794388620884_43e4b08c.jpg', title: 'Laughter in Bloom &bull; PORTRAITS', href: 'view-photos.html#portraits' },
    { image: 'assets/automotive/automotive-3.jpg', title: 'Cockpit Cockade &bull; AUTOMOTIVE DYNAMICS', href: 'view-photos.html#automotive' },
    { image: 'assets/kal-utsav/kal-utsav-9.jpg', title: 'Radha Krishna Persona &bull; KAL-UTSAV', href: 'view-photos.html#kal-utsav' },
    { image: 'assets/invincia/invincia-21.jpg', title: 'Raw Cadence &bull; INVINCIA 2026', href: 'view-photos.html#invincia' },
    { image: 'assets/portraits/media_1794388620889_8277b879.jpg', title: 'Heritage Elegance &bull; PORTRAITS', href: 'view-photos.html#portraits' },
    { image: 'assets/automotive/automotive-4.jpg', title: 'Autobot Chrome &bull; AUTOMOTIVE DYNAMICS', href: 'view-photos.html#automotive' },
    { image: 'assets/kal-utsav/kal-utsav-28.jpg', title: 'Mandala Fire Dance &bull; KAL-UTSAV', href: 'view-photos.html#kal-utsav' },
    { image: 'assets/invincia/invincia-26.jpg', title: 'Monochrome Ascension &bull; INVINCIA 2026', href: 'view-photos.html#invincia' },
    { image: 'assets/portraits/media_1794279770784_37dfbba0.jpg', title: 'Stage Composure &bull; PORTRAITS', href: 'view-photos.html#portraits' },
    { image: 'assets/kal-utsav/kal-utsav-18.jpg', title: 'Yakshagana Intensity &bull; KAL-UTSAV', href: 'view-photos.html#kal-utsav' },
    { image: 'assets/invincia/invincia-29.jpg', title: 'Smoke & Spotlight &bull; INVINCIA 2026', href: 'view-photos.html#invincia' }
  ];

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const columnFactor = (index, variance) => {
    const pseudo = ((index * 0.6180339887 + 0.35) % 1) * 2 - 1;
    return 1 + variance * pseudo;
  };

  class DriftWallInstance {
    constructor(container, options = {}) {
      if (!container) return;
      this.container = container;

      // Detect full-screen background mode
      const isFullScreen = Boolean(options.fullScreen || (container && container.classList.contains('work-driftwall-fullscreen-bg')));
      this.isFullScreen = isFullScreen;

      const screenW = typeof window !== 'undefined' ? window.innerWidth : 1200;
      const screenH = typeof window !== 'undefined' ? window.innerHeight : 800;
      const calcCols = isFullScreen
        ? (screenW > 1440 ? 7 : (screenW > 840 ? 6 : (screenW > 560 ? 4 : 3)))
        : 5;

      const calcTileW = isFullScreen && screenW < 768 ? 160 : 200;
      const calcTileH = isFullScreen && screenW < 768 ? 106 : 132;

      // Props and Defaults from React Bits spec
      this.items = options.items && options.items.length ? options.items : (options.useDefaultPicsum ? DEFAULT_ITEMS : PORTFOLIO_ITEMS);
      this.columns = Number(options.columns ?? calcCols);
      this.tileWidth = Number(options.tileWidth ?? calcTileW);
      this.tileHeight = Number(options.tileHeight ?? calcTileH);
      this.gap = Number(options.gap ?? (isFullScreen ? 20 : 18));
      this.radius = Number(options.radius ?? 14);
      this.tilt = Number(options.tilt ?? (isFullScreen ? 14 : 16));
      this.turn = Number(options.turn ?? (isFullScreen ? -12 : -14));
      this.roll = Number(options.roll ?? 0);
      this.perspective = Number(options.perspective ?? (isFullScreen ? 1300 : 1200));
      this.depth = Number(options.depth ?? (isFullScreen ? 100 : 120));
      this.speed = Number(options.speed ?? (isFullScreen ? 36 : 42));
      this.direction = options.direction === 'down' ? 'down' : 'up';
      this.variance = Number(options.variance ?? 0.45);
      this.parallax = Number(options.parallax ?? 0.55);
      this.pauseOnHover = Boolean(options.pauseOnHover ?? false);
      this.lift = Number(options.lift ?? 64);
      this.fade = Number(options.fade ?? (isFullScreen ? 0.5 : 0.6));
      this.dim = Number(options.dim ?? (isFullScreen ? 0.65 : 0.55));
      this.grayscale = Boolean(options.grayscale ?? false);
      this.overlayColor = options.overlayColor ?? '#060010';
      this.className = options.className || '';

      // Internal State
      this.vpW = screenW;
      this.vpH = screenH;
      this.pendingHitTest = null;
      this.lastHitTestTs = 0;
      this.containerHeight = isFullScreen ? screenH : (container.clientHeight || 600);
      this.reduced = prefersReducedMotion();
      this.pointer = { x: 0, y: 0 };
      this.pointerDamped = { x: 0, y: 0 };
      this.activeId = null;
      this.hoveredCol = -1;
      this.wallHovered = false;
      this.lastTs = null;
      this.rafId = null;

      // DOM Elements & Refs
      this.planeEl = null;
      this.trackEls = [];
      this.tileEls = new Map();

      // Calculation Caches
      this.columnItems = [];
      this.columnMeta = [];
      this.baseVelocities = [];
      this.offsets = [];
      this.velocities = [];

      this.init();
    }

    init() {
      this.setupColumns();
      this.render();
      this.bindEvents();
      this.startAnimation();
    }

    setupColumns() {
      // Partition items into columns
      this.columnItems = Array.from({ length: this.columns }, () => []);
      this.items.forEach((item, i) => {
        this.columnItems[i % this.columns].push(item);
      });
      this.columnItems = this.columnItems.map(col => (col.length ? col : this.items.slice(0, 1)));

      // Base velocities for each column
      const dirSign = this.direction === 'up' ? 1 : -1;
      this.baseVelocities = this.columnItems.map((_, c) => {
        const altSign = c % 2 === 0 ? 1 : -1;
        return this.speed * columnFactor(c, this.variance) * dirSign * altSign;
      });

      this.updateColumnMeta();
    }

    updateColumnMeta() {
      const unit = this.tileHeight + this.gap;
      this.columnMeta = this.columnItems.map(col => {
        const copyHeight = Math.max(unit, col.length * unit);
        const copies = Math.max(2, Math.ceil((this.containerHeight * 1.6) / copyHeight) + 1);
        return { copyHeight, copies };
      });

      if (!this.offsets.length) {
        this.offsets = this.columnMeta.map((meta, c) => meta.copyHeight * ((c * 0.37) % 1));
        this.velocities = this.columnItems.map(() => 0);
      }
    }

    render() {
      // Setup Root Element styling and CSS variables
      this.container.classList.add('drift-wall');
      if (this.reduced) this.container.classList.add('drift-wall--reduced');
      if (this.className) {
        this.className.split(' ').forEach(cls => cls && this.container.classList.add(cls));
      }

      this.container.style.setProperty('--dw-tile-w', `${this.tileWidth}px`);
      this.container.style.setProperty('--dw-tile-h', `${this.tileHeight}px`);
      this.container.style.setProperty('--dw-gap', `${this.gap}px`);
      this.container.style.setProperty('--dw-radius', `${this.radius}px`);
      this.container.style.setProperty('--dw-perspective', `${this.perspective}px`);
      this.container.style.setProperty('--dw-lift', `${this.lift}px`);
      this.container.style.setProperty('--dw-dim', this.dim);
      this.container.style.setProperty('--dw-gray', this.grayscale ? 1 : 0);
      this.container.style.setProperty('--dw-overlay', this.overlayColor);
      this.container.style.setProperty('--dw-edge', `${Math.max(0, (1 - this.fade) * 100)}%`);

      this.container.setAttribute('role', 'group');
      this.container.setAttribute('aria-label', 'Drifting wall of tiles');

      // Clear existing content
      this.container.innerHTML = '';
      this.trackEls = [];
      this.tileEls.clear();

      // Create 3D Plane
      this.planeEl = document.createElement('div');
      this.planeEl.className = 'drift-wall__plane';

      // Create Columns & Tracks
      this.columnItems.forEach((col, c) => {
        const meta = this.columnMeta[c];
        const colEl = document.createElement('div');
        colEl.className = 'drift-wall__col';

        const trackEl = document.createElement('div');
        trackEl.className = 'drift-wall__track';
        this.trackEls[c] = trackEl;

        for (let copyIndex = 0; copyIndex < meta.copies; copyIndex++) {
          col.forEach((item, itemIndex) => {
            const tileId = `${c}-${copyIndex}-${itemIndex}`;
            const tileEl = this.createTileElement(item, tileId, c);
            this.tileEls.set(tileId, tileEl);
            trackEl.appendChild(tileEl);
          });
        }

        colEl.appendChild(trackEl);
        this.planeEl.appendChild(colEl);
      });

      this.container.appendChild(this.planeEl);
      this.applyPlaneTransform(0, 0);
    }

    createTileElement(item, id, colIndex) {
      const isLink = Boolean(item.href);
      const el = document.createElement(isLink ? 'a' : 'div');
      el.className = 'drift-wall__tile';
      el.dataset.tileId = id;
      el.dataset.col = String(colIndex);

      if (isLink) {
        el.href = item.href;
      } else {
        el.setAttribute('tabindex', '0');
        el.setAttribute('role', 'button');
      }
      el.setAttribute('aria-label', item.title || 'Portfolio photo tile');

      const inner = document.createElement('span');
      inner.className = 'drift-wall__inner';

      const img = document.createElement('img');
      img.src = item.image;
      img.alt = item.title || '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.draggable = false;

      const overlay = document.createElement('span');
      overlay.className = 'drift-wall__overlay';
      overlay.setAttribute('aria-hidden', 'true');

      inner.appendChild(img);
      inner.appendChild(overlay);
      el.appendChild(inner);

      // Keyboard Accessibility
      el.addEventListener('focus', () => this.activate(id, colIndex));
      el.addEventListener('blur', () => this.release());

      return el;
    }

    activate(id, colIndex) {
      if (this.activeId === id) return;
      if (this.activeId && this.tileEls.has(this.activeId)) {
        this.tileEls.get(this.activeId).classList.remove('is-active');
      }
      this.activeId = id;
      this.hoveredCol = Number(colIndex);
      if (id && this.tileEls.has(id)) {
        this.tileEls.get(id).classList.add('is-active');
      }
    }

    release() {
      if (this.activeId && this.tileEls.has(this.activeId)) {
        this.tileEls.get(this.activeId).classList.remove('is-active');
      }
      this.activeId = null;
      this.hoveredCol = -1;
    }

    applyPlaneTransform(px, py) {
      if (!this.planeEl) return;
      this.planeEl.style.transform =
        `translate(-50%, -50%) scale(1.18) ` +
        `rotateX(${this.tilt + py}deg) rotateY(${this.turn + px}deg) rotateZ(${this.roll}deg) ` +
        `translateZ(${-this.depth}px)`;
    }

    bindEvents() {
      // Reduced Motion Media Query
      if (typeof window !== 'undefined' && window.matchMedia) {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const onMotionChange = e => {
          this.reduced = e.matches;
          if (this.reduced) {
            this.container.classList.add('drift-wall--reduced');
          } else {
            this.container.classList.remove('drift-wall--reduced');
          }
        };
        if (mq.addEventListener) {
          mq.addEventListener('change', onMotionChange);
        }
      }

      // ResizeObserver
      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(([entry]) => {
          const newH = entry?.contentRect?.height || this.container.clientHeight || 600;
          if (Math.abs(newH - this.containerHeight) > 20) {
            this.containerHeight = newH;
            this.updateColumnMeta();
          }
        });
        ro.observe(this.container);
      }

      // High-performance pointer tracking without forced layout/reflow
      this.onPointerMove = e => {
        if (this.parallax > 0 && !this.reduced) {
          const w = this.isFullScreen ? this.vpW : (this.containerRect?.width || this.vpW);
          const h = this.isFullScreen ? this.vpH : (this.containerRect?.height || this.vpH);
          const originX = this.isFullScreen ? 0 : (this.containerRect?.left || 0);
          const originY = this.isFullScreen ? 0 : (this.containerRect?.top || 0);
          this.pointer.x = (e.clientX - originX) / w - 0.5;
          this.pointer.y = (e.clientY - originY) / h - 0.5;
        }
        // Save pending coordinates for throttled hit-testing inside requestAnimationFrame
        this.pendingHitTest = { x: e.clientX, y: e.clientY };
      };

      this.onPointerEnter = () => {
        this.wallHovered = true;
      };

      this.onPointerLeave = () => {
        this.wallHovered = false;
        this.pointer.x = 0;
        this.pointer.y = 0;
        this.pendingHitTest = null;
        this.release();
      };

      this.onResize = () => {
        this.vpW = typeof window !== 'undefined' ? window.innerWidth : 1200;
        this.vpH = typeof window !== 'undefined' ? window.innerHeight : 800;
        if (this.isFullScreen) {
          const newH = this.vpH;
          if (Math.abs(newH - this.containerHeight) > 30) {
            this.containerHeight = newH;
            this.updateColumnMeta();
          }
        } else {
          this.containerRect = this.container.getBoundingClientRect();
        }
      };

      if (this.isFullScreen) {
        window.addEventListener('pointermove', this.onPointerMove, { passive: true });
        window.addEventListener('pointerleave', this.onPointerLeave, { passive: true });
        window.addEventListener('resize', this.onResize, { passive: true });
      } else {
        const eventTarget = this.container.closest('.work-hero-driftwall-section') || this.container;
        this.eventTarget = eventTarget;
        this.containerRect = this.container.getBoundingClientRect();
        eventTarget.addEventListener('pointermove', this.onPointerMove, { passive: true });
        eventTarget.addEventListener('pointerenter', this.onPointerEnter, { passive: true });
        eventTarget.addEventListener('pointerleave', this.onPointerLeave, { passive: true });
        window.addEventListener('resize', this.onResize, { passive: true });
      }

      // Window blur safety
      window.addEventListener('blur', () => this.release());
    }

    startAnimation() {
      const animate = ts => {
        if (this.lastTs === null) this.lastTs = ts;
        // Clamp dt between 0.001s and 0.033s (30fps min floor) to prevent frame stutter
        const dt = Math.min(0.033, Math.max(0.001, (ts - this.lastTs) / 1000));
        this.lastTs = ts;

        // Responsive damping: 0.038s time constant eliminates the lagging-behind delay
        const maxTilt = this.parallax * 8;
        const targetX = this.pointer.x * maxTilt;
        const targetY = -this.pointer.y * maxTilt;
        const damp = 1 - Math.exp(-dt / 0.038);
        this.pointerDamped.x += (targetX - this.pointerDamped.x) * damp;
        this.pointerDamped.y += (targetY - this.pointerDamped.y) * damp;
        this.applyPlaneTransform(this.pointerDamped.x, this.pointerDamped.y);

        // Throttled hit-testing (max once every 45ms) to eliminate main-thread layout thrashing
        if (this.pendingHitTest && (ts - this.lastHitTestTs > 45)) {
          this.lastHitTestTs = ts;
          const hit = document.elementFromPoint(this.pendingHitTest.x, this.pendingHitTest.y);
          const tile = hit && hit.closest ? hit.closest('[data-tile-id]') : null;
          if (!tile) {
            this.release();
          } else {
            const id = tile.dataset.tileId;
            const col = Number(tile.dataset.col);
            this.activate(id, col);
          }
          this.pendingHitTest = null;
        }

        if (!this.reduced) {
          for (let c = 0; c < this.trackEls.length; c++) {
            const meta = this.columnMeta[c];
            if (!meta) continue;

            const paused = this.wallHovered && this.pauseOnHover;
            const factor = paused || this.hoveredCol === c ? 0 : 1;
            const target = this.baseVelocities[c] * factor;

            // Fluid column velocity easing (0.08s slowdown, 0.12s speedup)
            const ease = 1 - Math.exp(-dt / (target === 0 ? 0.08 : 0.12));
            this.velocities[c] += (target - this.velocities[c]) * ease;
            let next = (this.offsets[c] ?? 0) + this.velocities[c] * dt;
            next = ((next % meta.copyHeight) + meta.copyHeight) % meta.copyHeight;
            this.offsets[c] = next;

            const el = this.trackEls[c];
            if (el) el.style.transform = `translate3d(0, ${-next.toFixed(1)}px, 0)`;
          }
        } else {
          for (let c = 0; c < this.trackEls.length; c++) {
            const el = this.trackEls[c];
            const meta = this.columnMeta[c];
            if (el && meta) el.style.transform = `translate3d(0, ${-(this.offsets[c] ?? 0).toFixed(1)}px, 0)`;
          }
        }

        this.rafId = requestAnimationFrame(animate);
      };

      this.rafId = requestAnimationFrame(animate);
    }

    destroy() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.isFullScreen) {
        window.removeEventListener('pointermove', this.onPointerMove);
        window.removeEventListener('pointerleave', this.onPointerLeave);
        window.removeEventListener('resize', this.onResize);
      } else {
        const target = this.eventTarget || this.container;
        target.removeEventListener('pointermove', this.onPointerMove);
        target.removeEventListener('pointerenter', this.onPointerEnter);
        target.removeEventListener('pointerleave', this.onPointerLeave);
      }
      this.container.innerHTML = '';
    }
  }

  // Factory initializer function
  function initDriftWall(target, options) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return null;
    return new DriftWallInstance(el, options);
  }

  // Expose to window / module
  global.DriftWall = DriftWallInstance;
  global.initDriftWall = initDriftWall;

  // Auto-initialize if target present in DOM
  document.addEventListener('DOMContentLoaded', () => {
    const targets = document.querySelectorAll('[data-drift-wall], #driftWallContainer');
    targets.forEach(target => {
      if (!target._driftWallInitialized) {
        target._driftWallInitialized = true;
        initDriftWall(target);
      }
    });
  });

})(typeof window !== 'undefined' ? window : this);
