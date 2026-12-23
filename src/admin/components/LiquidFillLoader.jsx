// Premium liquid-fill loading overlay for the admin login flow.
// Pure SVG + CSS animations — no external dependencies.
// Uses Pizza Point theme colors: gold (#FFB300) liquid on dark glass.

const LiquidFillLoader = () => (
  <div
    className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 rounded-2xl bg-dark/95 backdrop-blur-sm"
    role="status"
    aria-live="polite"
    aria-label="Authenticating, please wait"
  >
    <svg
      className="lf-flask"
      viewBox="0 0 120 160"
      width="96"
      height="128"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="lfLiquid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFD54F" />
          <stop offset="55%" stopColor="#FFB300" />
          <stop offset="100%" stopColor="#C67C00" />
        </linearGradient>
        <linearGradient id="lfSurface" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF3C4" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#FFB300" stopOpacity="0" />
        </linearGradient>
        <clipPath id="lfClip">
          <path d="M48 6 H72 V42 L98 116 Q103 125 93 125 H27 Q17 125 22 116 L48 42 Z" />
        </clipPath>
        <filter id="lfGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Glass flask body */}
      <path
        d="M48 6 H72 V42 L98 116 Q103 125 93 125 H27 Q17 125 22 116 L48 42 Z"
        fill="rgba(255,255,255,0.04)"
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Glass highlight */}
      <path
        d="M52 12 V40 L34 108"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Liquid (clipped to flask interior) */}
      <g clipPath="url(#lfClip)">
        <g className="lf-liquid-rise" filter="url(#lfGlow)">
          <rect x="0" y="48" width="120" height="90" fill="url(#lfLiquid)" />
          {/* Surface sheen */}
          <rect x="0" y="48" width="120" height="7" fill="url(#lfSurface)" />
          {/* Drifting waves */}
          <g className="lf-wave lf-wave-back">
            <path
              d="M-160 50 q10 -7 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 V170 H-160 Z"
              fill="rgba(255,255,255,0.10)"
            />
          </g>
          <g className="lf-wave lf-wave-front">
            <path
              d="M-160 51 q10 -9 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 V170 H-160 Z"
              fill="rgba(255,255,255,0.16)"
            />
          </g>
          {/* Rising bubbles */}
          <circle className="lf-bubble lf-bubble-1" cx="42" cy="118" r="3" fill="rgba(255,255,255,0.35)" />
          <circle className="lf-bubble lf-bubble-2" cx="66" cy="122" r="2.2" fill="rgba(255,255,255,0.3)" />
          <circle className="lf-bubble lf-bubble-3" cx="84" cy="116" r="2.6" fill="rgba(255,255,255,0.32)" />
        </g>
      </g>
    </svg>

    <p className="lf-label">
      Authenticating<span className="lf-dots" aria-hidden="true"><span>.</span><span>.</span><span>.</span></span>
    </p>
  </div>
);

export default LiquidFillLoader;
