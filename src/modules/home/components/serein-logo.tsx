export function SereinLogo({
  compact = false,
  inverted = false,
}: {
  compact?: boolean;
  inverted?: boolean;
}) {
  const petalStroke = inverted ? "var(--bg-linen)" : "var(--ink-primary)";
  const titleColor = inverted ? "text-home-linen" : "text-home-ink";
  const subColor = inverted ? "text-home-linen/70" : "text-home-muted";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {/* Minimalist 3-petal orchid + center mist-blue dewdrop + warm apricot inner petals + bottom skin-rhythm wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 48 44"
        fill="none"
        className={compact ? "h-8 w-8 shrink-0" : "h-10 w-10 shrink-0"}
      >
        <path
          d="M24 4.5C19.5 10 18 16 20 22.2C21.8 23.8 26.2 23.8 28 22.2C30 16 28.5 10 24 4.5Z"
          stroke={petalStroke}
          strokeWidth="1.25"
          strokeLinejoin="round"
          className="transition-colors duration-500"
        />
        <path
          d="M7.5 15.5C13 13.8 18.2 16.5 21.6 22C21.2 25.2 18.2 28.2 13.8 28.2C9.6 28.2 7 22.2 7.5 15.5Z"
          stroke={petalStroke}
          strokeWidth="1.25"
          strokeLinejoin="round"
          className="transition-colors duration-500"
        />
        <path
          d="M40.5 15.5C35 13.8 29.8 16.5 26.4 22C26.8 25.2 29.8 28.2 34.2 28.2C38.4 28.2 41 22.2 40.5 15.5Z"
          stroke={petalStroke}
          strokeWidth="1.25"
          strokeLinejoin="round"
          className="transition-colors duration-500"
        />
        {/* Warm apricot inner petals */}
        <path
          d="M14.6 21.8C16.8 20.5 19.2 21.8 20.8 24.4C18.8 26 16 26.2 14.2 24.8C13.6 24.1 13.8 22.4 14.6 21.8Z"
          fill="var(--apricot)"
          fillOpacity="0.88"
        />
        <path
          d="M33.4 21.8C31.2 20.5 28.8 21.8 27.2 24.4C29.2 26 32 26.2 33.8 24.8C34.4 24.1 34.2 22.4 33.4 21.8Z"
          fill="var(--apricot)"
          fillOpacity="0.88"
        />
        {/* Center mist-blue dewdrop */}
        <path
          d="M24 15.2C24 15.2 20.8 20 20.8 22.8C20.8 24.7 22.2 26.1 24 26.1C25.8 26.1 27.2 24.7 27.2 22.8C27.2 20 24 15.2 24 15.2Z"
          fill="var(--mist-blue)"
        />
        {/* Bottom skin-rhythm wave arcs */}
        <path
          d="M10 34.5C15.5 31.2 20.2 31.2 24 33.6C27.8 36 32.5 36 38 32.8"
          stroke="var(--mist-blue)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M14.5 38.6C18.8 36.8 23 36.9 26.8 38.2C30.2 39.3 33.4 38.8 36.2 37.4"
          stroke="var(--mist-blue)"
          strokeOpacity="0.6"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </svg>

      {/* Wordmark block: Bodoni Moda "Serein" + vertical "静露" + tiny "BOTANICAL SKINCARE" */}
      <span className="flex flex-col leading-none">
        <span className="inline-flex items-center gap-1">
          <span
            className={`font-bodoni font-medium tracking-[0.02em] transition-colors duration-500 ${titleColor} ${
              compact ? "text-xl" : "text-[1.65rem]"
            }`}
          >
            Serein
          </span>
          <span
            className={`font-editorial-zh text-[10px] leading-none tracking-[0.14em] transition-colors duration-500 ${subColor}`}
            style={{ writingMode: "vertical-rl" }}
          >
            静露
          </span>
        </span>
        {!compact ? (
          <span
            className={`font-serein-ui mt-0.5 text-[7.5px] font-medium tracking-[0.22em] uppercase transition-colors duration-500 ${subColor}`}
          >
            BOTANICAL SKINCARE
          </span>
        ) : null}
      </span>
    </span>
  );
}
