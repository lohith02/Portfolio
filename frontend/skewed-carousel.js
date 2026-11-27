/**
 * Skewed Carousel Engine
 * Interactive 3D Skewed Carousel of Cards that tilt as they slide
 * Styled with Soft Gallery White, Warm Light Gray, Deep Charcoal, and Muted Antique Gold
 */

(function (global) {
  'use strict';

  class SkewedCarouselInstance {
    constructor(container, options = {}) {
      if (!container) return;
      this.container = container;
      this.viewport = container.querySelector('.skewed-carousel-viewport') || container;
      this.track = container.querySelector('.skewed-carousel-track');
      this.cards = Array.from(container.querySelectorAll('.skewed-carousel-card'));
      this.prevBtn = container.querySelector('.skewed-nav-btn.prev');
      this.nextBtn = container.querySelector('.skewed-nav-btn.next');
      this.dotsContainer = container.querySelector('.skewed-pagination-dots');

      this.total = this.cards.length;
      if (this.total === 0) return;

      const ds = container.dataset || {};
      this.activeIndex = Math.max(0, Math.min(Number(options.initialIndex ?? ds.initialIndex ?? 0), this.total - 1));
      this.skewAngle = Number(options.skewAngle ?? ds.skewAngle ?? 4);
      this.maxTilt = Number(options.maxTilt ?? ds.maxTilt ?? 14);
      this.tiltDirection = Number(options.tiltDirection ?? ds.tiltDirection ?? 1);

      // Drag state
      this.isDragging = false;
      this.hasDragged = false;
      this.startX = 0;
      this.dragDelta = 0;
      this.currentTranslateX = 0;
      this.cardWidth = 0;
      this.gap = 36;

      this.init();
    }

    init() {
      this.createDots();
      this.measure();
      this.updatePositions(0);
      this.bindEvents();

      // Trigger word entrance animation if available
      if (typeof window.triggerWordEntrance === 'function') {
        window.triggerWordEntrance(this.container);
      }
    }

    createDots() {
      if (!this.dotsContainer) return;
      this.dotsContainer.innerHTML = '';
      this.dots = [];

      for (let i = 0; i < this.total; i++) {
        const dot = document.createElement('button');
        dot.className = `skewed-dot ${i === this.activeIndex ? 'is-active' : ''}`;
        dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
        dot.addEventListener('click', (e) => {
          e.preventDefault();
          this.goTo(i);
        });
        this.dotsContainer.appendChild(dot);
        this.dots.push(dot);
      }
    }

    measure() {
      if (!this.cards[0] || !this.viewport) return;
      this.cardWidth = this.cards[0].offsetWidth || 600;
      const computedGap = window.getComputedStyle(this.track).gap;
      this.gap = parseFloat(computedGap) || 36;
      this.viewportWidth = this.viewport.offsetWidth || window.innerWidth;
    }

    updatePositions(dragOffset = 0) {
      if (!this.track || !this.cards.length) return;

      const viewportCenter = this.viewportWidth / 2;
      const cardCenter = this.cardWidth / 2;
      const step = this.cardWidth + this.gap;

      // Base translation to center the active card
      const baseTranslate = viewportCenter - cardCenter - (this.activeIndex * step);
      const totalTranslate = baseTranslate + dragOffset;

      this.track.style.transform = `translateX(${totalTranslate.toFixed(1)}px)`;

      // Dynamic tilt and skew for each card based on offset
      const dragFraction = dragOffset / step;

      this.cards.forEach((card, index) => {
        const diff = index - this.activeIndex - dragFraction;
        const absDiff = Math.abs(diff);

        // Yaw angle: cards flip in opposite direction as requested (positive yaw for cards on right)
        const tilt = Math.max(-this.maxTilt, Math.min(this.maxTilt, diff * 12 * this.tiltDirection));
        // Dynamic drag skew: adds an agile tilt proportional to drag in opposite direction
        const dragSkew = Math.max(-6, Math.min(6, dragFraction * -8 * this.tiltDirection));
        const skewY = (this.skewAngle * this.tiltDirection) + dragSkew;
        const scale = Math.max(0.86, 1 - absDiff * 0.08);
        const opacity = Math.max(0.65, 1 - absDiff * 0.22);
        const zIndex = Math.max(1, 10 - Math.round(absDiff * 2));

        card.style.transform = `scale(${scale.toFixed(3)}) rotateY(${tilt.toFixed(1)}deg) skewY(${skewY.toFixed(1)}deg)`;
        card.style.opacity = opacity.toFixed(2);
        card.style.zIndex = zIndex;

        if (index === this.activeIndex && Math.abs(dragOffset) < 10) {
          card.classList.add('is-active');
        } else {
          card.classList.remove('is-active');
        }
      });

      // Update dots
      if (this.dots) {
        this.dots.forEach((dot, i) => {
          if (i === this.activeIndex) {
            dot.classList.add('is-active');
          } else {
            dot.classList.remove('is-active');
          }
        });
      }

      // Update button disabled state
      if (this.prevBtn) this.prevBtn.disabled = this.activeIndex === 0;
      if (this.nextBtn) this.nextBtn.disabled = this.activeIndex === this.total - 1;
    }

    goTo(index) {
      const target = Math.max(0, Math.min(index, this.total - 1));
      this.activeIndex = target;
      this.track.classList.remove('is-dragging');
      this.updatePositions(0);
    }

    next() {
      if (this.activeIndex < this.total - 1) {
        this.goTo(this.activeIndex + 1);
      }
    }

    prev() {
      if (this.activeIndex > 0) {
        this.goTo(this.activeIndex - 1);
      }
    }

    bindEvents() {
      // Prev / Next button listeners
      if (this.prevBtn) {
        this.prevBtn.addEventListener('click', (e) => {
          e.preventDefault();
          this.prev();
        });
      }
      if (this.nextBtn) {
        this.nextBtn.addEventListener('click', (e) => {
          e.preventDefault();
          this.next();
        });
      }

      // Clicking a non-active card centers it
      this.cards.forEach((card, index) => {
        card.addEventListener('click', (e) => {
          if (this.hasDragged) {
            e.preventDefault();
            e.stopPropagation();
            return;
          }
          if (index !== this.activeIndex) {
            e.preventDefault();
            this.goTo(index);
          }
        });
      });

      // Drag / Swipe Pointer Events
      const onPointerDown = (e) => {
        this.isDragging = true;
        this.hasDragged = false;
        this.startX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
        this.dragDelta = 0;
        this.track.classList.add('is-dragging');
      };

      const onPointerMove = (e) => {
        if (!this.isDragging) return;
        const currentX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
        this.dragDelta = currentX - this.startX;
        if (Math.abs(this.dragDelta) > 10) {
          this.hasDragged = true;
        }
        this.updatePositions(this.dragDelta);
      };

      const onPointerUp = () => {
        if (!this.isDragging) return;
        this.isDragging = false;
        this.track.classList.remove('is-dragging');

        const threshold = 55;
        if (this.dragDelta < -threshold && this.activeIndex < this.total - 1) {
          this.next();
        } else if (this.dragDelta > threshold && this.activeIndex > 0) {
          this.prev();
        } else {
          this.goTo(this.activeIndex);
        }
        this.dragDelta = 0;
        setTimeout(() => {
          this.hasDragged = false;
        }, 120);
      };

      this.viewport.addEventListener('pointerdown', onPointerDown, { passive: true });
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);

      // Keyboard navigation
      window.addEventListener('keydown', (e) => {
        const rect = this.container.getBoundingClientRect();
        const isInView = rect.top < window.innerHeight && rect.bottom > 0;
        if (!isInView) return;

        if (e.key === 'ArrowRight') this.next();
        if (e.key === 'ArrowLeft') this.prev();
      });

      // Responsive resize handling
      window.addEventListener('resize', () => {
        this.measure();
        this.updatePositions(0);
      });
    }
  }

  function initSkewedCarousel(target, options) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return null;
    return new SkewedCarouselInstance(el, options);
  }

  global.SkewedCarousel = SkewedCarouselInstance;
  global.initSkewedCarousel = initSkewedCarousel;

  // Auto-init on DOMContentLoaded
  document.addEventListener('DOMContentLoaded', () => {
    const carouselEl = document.querySelector('.skewed-carousel-container, [data-skewed-carousel]');
    if (carouselEl && !carouselEl._skewedCarouselInit) {
      carouselEl._skewedCarouselInit = true;
      initSkewedCarousel(carouselEl);
    }
  });

})(typeof window !== 'undefined' ? window : this);
