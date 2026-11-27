"use client";
import React, { useRef, useEffect, useState } from "react";
import { motion } from "motion/react";

export const TextHoverEffect = ({
  text,
  duration,
  automatic = true,
}: {
  text: string;
  duration?: number;
  automatic?: boolean;
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);
  const [maskPosition, setMaskPosition] = useState({ cx: "50%", cy: "50%" });

  useEffect(() => {
    if (svgRef.current && cursor.x !== 0 && cursor.y !== 0) {
      const svgRect = svgRef.current.getBoundingClientRect();
      const cxPercentage = ((cursor.x - svgRect.left) / svgRect.width) * 100;
      const cyPercentage = ((cursor.y - svgRect.top) / svgRect.height) * 100;
      setMaskPosition({
        cx: `${cxPercentage}%`,
        cy: `${cyPercentage}%`,
      });
    }
  }, [cursor]);

  return (
    <svg
      ref={svgRef}
      width="100%"
      height="100%"
      viewBox="0 0 300 100"
      xmlns="http://www.w3.org/2000/svg"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={(e) => setCursor({ x: e.clientX, y: e.clientY })}
      className="select-none overflow-visible"
    >
      <defs>
        <!-- Full spectrum gradient always radiant -->
        <linearGradient
          id="textGradient"
          gradientUnits="userSpaceOnUse"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="0%"
        >
          <stop offset="0%" stopColor="#eab308" />
          <stop offset="18%" stopColor="#ef4444" />
          <stop offset="38%" stopColor="#ec4899" />
          <stop offset="58%" stopColor="#3b82f6" />
          <stop offset="78%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>

        <!-- Luminous Bloom Filter -->
        <filter id="glowFilter" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.4" result="blur1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="5.8" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <!-- Wider Radial Mask with Ambient Base Floor for Full Glow -->
        <motion.radialGradient
          id="revealMask"
          gradientUnits="userSpaceOnUse"
          r="38%"
          initial={{ cx: "10%", cy: "50%" }}
          animate={
            hovered
              ? maskPosition
              : automatic
              ? { cx: ["10%", "90%", "50%"], cy: ["50%", "45%", "50%"] }
              : maskPosition
          }
          transition={
            hovered
              ? duration
                ? { duration, ease: "easeOut" }
                : {
                    type: "spring",
                    stiffness: 180,
                    damping: 22,
                  }
              : {
                  duration: 2.8,
                  ease: [0.16, 1, 0.3, 1],
                }
          }
        >
          <stop offset="0%" stopColor="white" stopOpacity="1" />
          <stop offset="45%" stopColor="white" stopOpacity="0.9" />
          <stop offset="75%" stopColor="white" stopOpacity="0.45" />
          <stop offset="100%" stopColor="white" stopOpacity="0.22" />
        </motion.radialGradient>
        <mask id="textMask">
          <rect
            x="0"
            y="0"
            width="100%"
            height="100%"
            fill="url(#revealMask)"
          />
        </mask>
      </defs>

      <!-- Baseline Outline -->
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="middle"
        strokeWidth="0.32"
        className="fill-transparent stroke-neutral-200 font-[helvetica] text-7xl font-bold dark:stroke-neutral-800"
        style={{ opacity: hovered ? 1 : 0.85 }}
      >
        {text}
      </text>

      <!-- Entrance Stroke Animation -->
      <motion.text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="middle"
        strokeWidth="0.32"
        className="fill-transparent stroke-neutral-200 font-[helvetica] text-7xl font-bold dark:stroke-neutral-800"
        initial={{ strokeDashoffset: 1000, strokeDasharray: 1000, opacity: 0.2 }}
        animate={{
          strokeDashoffset: 0,
          strokeDasharray: 1000,
          opacity: 0.85,
        }}
        transition={{
          duration: 3.2,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        {text}
      </motion.text>

      <!-- Soft Luminous Bloom Underlay -->
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="middle"
        stroke="url(#textGradient)"
        strokeWidth="1.8"
        mask="url(#textMask)"
        filter="url(#glowFilter)"
        className="fill-transparent font-[helvetica] text-7xl font-bold"
        style={{ opacity: 0.85, mixBlendMode: "screen" }}
      >
        {text}
      </text>

      <!-- Crisp Core Reveal -->
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="middle"
        stroke="url(#textGradient)"
        strokeWidth="0.35"
        mask="url(#textMask)"
        className="fill-transparent font-[helvetica] text-7xl font-bold"
      >
        {text}
      </text>
    </svg>
  );
};

export default TextHoverEffect;
