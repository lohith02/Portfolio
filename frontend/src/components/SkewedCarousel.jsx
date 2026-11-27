'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import './SkewedCarousel.css';

const DEFAULT_ITEMS = [
  {
    badge: '01 / EVENT ARCHIVE',
    meta: 'Live Atmosphere • Festival • Concert',
    title: 'Every crowd has a story.',
    desc: 'Movement, stage energy, neon lights, and intimate human expressions tucked inside vibrant crowds.',
    image: 'assets/invincia/invincia-1.jpg',
    href: 'view-photos.html#invincia'
  },
  {
    badge: '02 / EDITORIAL • PEOPLE',
    meta: 'Honest Stillness • Natural Light',
    title: 'People caught between moments.',
    desc: 'Portraits made with room for stillness, vulnerability, and an unguarded point of view.',
    image: 'assets/portraits/media_1794279770790_7010941b.jpg?v=master',
    href: 'view-photos.html#portraits'
  },
  {
    badge: '03 / MACHINES • MOTION',
    meta: 'Sculpted Lines • Speed • Precision',
    title: 'Steel, speed, and form.',
    desc: 'Engineering turned into art. Highlighting curvature, reflection, and the quiet power of moving machines.',
    image: 'assets/automotive/automotive-banner.jpg?v=autoshow',
    href: 'view-photos.html#automotive'
  },
  {
    badge: '04 / CULTURAL • FESTIVAL',
    meta: 'Folk Traditions • Dynamic Heritage',
    title: 'KAL-Utsav',
    desc: 'Vibrant cultural tapestries, traditional folk dances, spirited Garba rhythms, and kaleidoscopic festivities.',
    image: 'assets/kal-utsav/kal-utsav-1.jpg',
    href: 'view-photos.html#kal-utsav'
  }
];

export const SkewedCarousel = ({
  items = DEFAULT_ITEMS,
  skewAngle = 4,
  maxTilt = 14,
  tiltDirection = 1,
  autoPlay = false,
  autoPlayInterval = 5000,
  className = ''
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const startX = useRef(0);
  const currentDrag = useRef(0);
  const trackRef = useRef(null);
  const viewportRef = useRef(null);

  const total = items.length;

  const nextSlide = useCallback(() => {
    setActiveIndex((prev) => (prev < total - 1 ? prev + 1 : 0));
  }, [total]);

  const prevSlide = useCallback(() => {
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : total - 1));
  }, [total]);

  // Handle Drag / Touch
  const handlePointerDown = (e) => {
    setIsDragging(true);
    startX.current = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    currentDrag.current = 0;
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const currentX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    const diff = currentX - startX.current;
    currentDrag.current = diff;
    setDragOffset(diff);
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    const threshold = 60;
    if (currentDrag.current < -threshold && activeIndex < total - 1) {
      nextSlide();
    } else if (currentDrag.current > threshold && activeIndex > 0) {
      prevSlide();
    }
    setDragOffset(0);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextSlide, prevSlide]);

  return (
    <div className={`skewed-carousel-container ${className}`}>
      <div
        ref={viewportRef}
        className="skewed-carousel-viewport"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div
          ref={trackRef}
          className={`skewed-carousel-track ${isDragging ? 'is-dragging' : ''}`}
          style={{
            transform: `translateX(calc(50% - ${activeIndex * 100}% - ${activeIndex * 36}px + ${dragOffset}px)) rotateY(${skewAngle}deg)`
          }}
        >
          {items.map((item, index) => {
            const diff = index - activeIndex - (isDragging ? dragOffset / 400 : 0);
            const cardTilt = Math.max(-maxTilt, Math.min(maxTilt, diff * 10 * tiltDirection));
            const cardScale = Math.max(0.88, 1 - Math.abs(diff) * 0.08);
            const cardOpacity = Math.max(0.6, 1 - Math.abs(diff) * 0.25);

            return (
              <a
                key={index}
                href={item.href}
                className={`skewed-carousel-card ${index === activeIndex ? 'is-active' : ''}`}
                style={{
                  transform: `scale(${cardScale}) rotateY(${cardTilt}deg) skewY(${skewAngle * tiltDirection}deg)`,
                  opacity: cardOpacity,
                  zIndex: 10 - Math.abs(index - activeIndex)
                }}
              >
                <div className="skewed-card-media">
                  <img src={item.image} alt={item.title} loading="lazy" draggable={false} />
                </div>
                <div className="skewed-card-overlay"></div>
                <span className="skewed-card-badge">{item.badge}</span>
                <div className="skewed-card-content">
                  <div className="skewed-card-text-block">
                    <p className="skewed-card-meta">{item.meta}</p>
                    <h3 className="skewed-card-title">{item.title}</h3>
                    <p className="skewed-card-desc">{item.desc}</p>
                  </div>
                  <span className="skewed-card-btn">
                    VIEW PHOTOS &rarr;
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </div>

      {/* Controls */}
      <div className="skewed-carousel-controls">
        <button
          className="skewed-nav-btn prev"
          onClick={prevSlide}
          aria-label="Previous Collection"
          disabled={activeIndex === 0}
        >
          &larr;
        </button>

        <div className="skewed-pagination-dots">
          {items.map((_, i) => (
            <button
              key={i}
              className={`skewed-dot ${i === activeIndex ? 'is-active' : ''}`}
              onClick={() => setActiveIndex(i)}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>

        <button
          className="skewed-nav-btn next"
          onClick={nextSlide}
          aria-label="Next Collection"
          disabled={activeIndex === total - 1}
        >
          &rarr;
        </button>
      </div>
    </div>
  );
};

export default SkewedCarousel;
