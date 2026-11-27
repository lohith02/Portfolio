import React from "react";

export interface LetsGetInTouchProps {
  className?: string;
  onContactClick?: () => void;
}

export function LetsGetInTouch({ className = "", onContactClick }: LetsGetInTouchProps) {
  return (
    <div
      onClick={onContactClick}
      className={`relative inline-flex flex-col justify-center select-none bg-black text-white p-6 sm:p-12 md:p-16 transition-all duration-300 ${className}`}
      style={{
        fontFamily: "'EB Garamond', 'Cormorant Garamond', 'Garamond', Georgia, serif",
      }}
    >
      {/* Line 1: LET'S */}
      <div className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-normal leading-[1.18] tracking-[0.02em] text-white uppercase">
        LET’S
      </div>

      {/* Line 2: GET IN */}
      <div className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-normal leading-[1.18] tracking-[0.02em] text-white uppercase">
        GET IN
      </div>

      {/* Line 3: TOUCH */}
      <div className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-normal leading-[1.18] tracking-[0.02em] text-white uppercase">
        TOUCH
      </div>
    </div>
  );
}

export default LetsGetInTouch;
