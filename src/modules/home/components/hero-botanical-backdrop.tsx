"use client";

interface HeroBotanicalBackdropProps {
  /** Incrementing pulse counter triggered when hovering "开始皮肤档案" CTA */
  ripplePulseId: number;
  /** Optional ref for 0.35x scroll-exit parallax layering */
  parallaxRef?: React.RefObject<HTMLDivElement | null>;
}

export function HeroBotanicalBackdrop({
  ripplePulseId,
  parallaxRef,
}: HeroBotanicalBackdropProps) {
  return (
    <div
      ref={parallaxRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden will-change-transform"
    >
      {/* ==================== z-0: Left Watercolor Wet-Wash Layer ==================== */}
      <div className="watercolor-breathe absolute -top-24 -left-24 z-0 h-[125%] w-[62vw] max-w-[680px] min-w-[340px] opacity-[0.32]">
        <svg
          viewBox="0 0 640 900"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <filter
              id="serein-xuan-wash"
              x="-15%"
              y="-15%"
              width="130%"
              height="130%"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.016"
                numOctaves="3"
                seed="11"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="42"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
            <radialGradient id="wash-mist-blue" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#8FA7BE" stopOpacity="0.88" />
              <stop offset="55%" stopColor="#8FA7BE" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#8FA7BE" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="wash-apricot" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#D4AE92" stopOpacity="0.78" />
              <stop offset="58%" stopColor="#D4AE92" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#D4AE92" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="wash-sage" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#B9C6B8" stopOpacity="0.72" />
              <stop offset="60%" stopColor="#B9C6B8" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#B9C6B8" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g filter="url(#serein-xuan-wash)">
            <ellipse
              cx="145"
              cy="145"
              rx="220"
              ry="185"
              fill="url(#wash-mist-blue)"
            />
            <ellipse
              cx="305"
              cy="235"
              rx="215"
              ry="175"
              fill="url(#wash-apricot)"
            />
            <ellipse
              cx="120"
              cy="480"
              rx="180"
              ry="190"
              fill="url(#wash-sage)"
            />
            <ellipse
              cx="140"
              cy="690"
              rx="195"
              ry="170"
              fill="url(#wash-mist-blue)"
            />
            <ellipse
              cx="220"
              cy="795"
              rx="240"
              ry="175"
              fill="url(#wash-apricot)"
            />
          </g>
        </svg>
      </div>

      {/* Subtle hover ripple ring when hovering "开始皮肤档案" */}
      {ripplePulseId > 0 ? (
        <svg
          viewBox="0 0 360 360"
          fill="none"
          className="absolute bottom-20 left-12 z-[1] size-72"
        >
          <ellipse
            key={ripplePulseId}
            cx="180"
            cy="180"
            rx="110"
            ry="104"
            stroke="#8FA7BE"
            strokeWidth="1.2"
            className="hover-ripple-ring"
          />
        </svg>
      ) : null}

      {/* ==================== z-2: Lower-Left Magazine Color Swatch Specimen Card ==================== */}
      <div className="absolute bottom-6 left-6 z-[4] hidden rounded-md border border-home-ink/10 bg-white/82 px-3.5 py-2.5 shadow-soft backdrop-blur-sm md:block">
        <p className="font-serein-ui mb-2 text-[8.5px] font-medium tracking-[0.18em] text-home-muted uppercase">
          BOTANICAL SPECIMEN
        </p>
        <div className="flex items-start gap-2">
          <div className="flex flex-col gap-1">
            <span className="block h-5 w-7 rounded-[2px] bg-home-azure" />
            <span className="block h-[2px] w-5 rounded-full bg-home-ink/15" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="block h-5 w-7 rounded-[2px] bg-home-apricot" />
            <span className="block h-[2px] w-6 rounded-full bg-home-ink/15" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="block h-5 w-7 rounded-[2px] bg-home-sage" />
            <span className="block h-[2px] w-4 rounded-full bg-home-ink/15" />
          </div>
        </div>
      </div>
    </div>
  );
}
