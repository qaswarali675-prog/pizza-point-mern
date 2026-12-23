import { useEffect, useRef, useState } from 'react';
import './liquid-fill.css';

// Duration (ms) for the liquid to fill 0% -> 100%.
const FILL_DURATION = 2600;

// Circular liquid-glass loading overlay for the admin login flow.
// Reports real progress via `progressRef` and calls `onComplete` once
// the fill reaches exactly 100%. Pure SVG + CSS — no dependencies.
const LiquidFillLoader = ({ progressRef, onComplete }) => {
  const [progress, setProgress] = useState(0);
  const doneRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    let raf;
    const start = performance.now();

    const tick = (now) => {
      const t = Math.min(1, (now - start) / FILL_DURATION);
      // Ease-out fill; displayed % always matches the actual animation position.
      const pct = t >= 1 ? 100 : (1 - Math.pow(1 - t, 2.2)) * 100;
      progressRef.current = pct;
      setProgress(pct);

      if (t >= 1) {
        if (!doneRef.current) {
          doneRef.current = true;
          onCompleteRef.current?.();
        }
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [progressRef]);

  // Liquid group translation: 0% = fully drained (below clip), 100% = full.
  const liquidOffset = (1 - progress / 100) * 185;

  return (
    <div
      className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-6 rounded-2xl bg-dark/95 backdrop-blur-sm"
      role="status"
      aria-live="polite"
      aria-label={`Authenticating admin, ${Math.round(progress)} percent`}
    >
      <div className="lf-circle-wrap">
        <svg
          className="lf-glass"
          viewBox="0 0 200 200"
          width="180"
          height="180"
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
            <radialGradient id="lfGlassShade" cx="0.35" cy="0.3" r="0.9">
              <stop offset="0%" stopColor="rgba(255,255,255,0.10)" />
              <stop offset="60%" stopColor="rgba(255,255,255,0.03)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.18)" />
            </radialGradient>
            <clipPath id="lfClip">
              <circle cx="100" cy="100" r="84" />
            </clipPath>
            <filter id="lfGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer glass rings */}
          <circle cx="100" cy="100" r="95" stroke="rgba(255,255,255,0.10)" strokeWidth="1.5" />
          <circle
            cx="100" cy="100" r="88"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Glossy inner rim light */}
          <circle
            cx="100" cy="100" r="84.5"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1"
          />

          {/* Liquid clipped to the circle interior */}
          <g clipPath="url(#lfClip)">
            {/* Glass depth shading behind liquid */}
            <circle cx="100" cy="100" r="84" fill="url(#lfGlassShade)" />
            <g
              className="lf-liquid-body"
              style={{ transform: `translateY(${liquidOffset}px)` }}
              filter="url(#lfGlow)"
            >
              <rect x="0" y="34" width="200" height="190" fill="url(#lfLiquid)" />
              {/* Surface sheen */}
              <rect x="0" y="34" width="200" height="8" fill="url(#lfSurface)" />
              {/* Drifting waves at the liquid surface */}
              <g className="lf-wave lf-wave-back">
                <path
                  d="M-200 36 q12 -8 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 V240 H-200 Z"
                  fill="rgba(255,255,255,0.10)"
                />
              </g>
              <g className="lf-wave lf-wave-front">
                <path
                  d="M-200 37 q12 -10 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 V240 H-200 Z"
                  fill="rgba(255,255,255,0.18)"
                />
              </g>
              {/* Rising bubbles */}
              <circle className="lf-bubble lf-bubble-1" cx="70" cy="180" r="3.4" fill="rgba(255,255,255,0.35)" />
              <circle className="lf-bubble lf-bubble-2" cx="118" cy="186" r="2.6" fill="rgba(255,255,255,0.3)" />
              <circle className="lf-bubble lf-bubble-3" cx="150" cy="176" r="3" fill="rgba(255,255,255,0.32)" />
            </g>
          </g>

          {/* Glass reflections (above liquid) */}
          <ellipse
            cx="62" cy="52" rx="30" ry="13"
            fill="rgba(255,255,255,0.14)"
            transform="rotate(-28 62 52)"
          />
          <ellipse
            cx="140" cy="160" rx="22" ry="9"
            fill="rgba(255,255,255,0.07)"
            transform="rotate(-28 140 160)"
          />
          <circle cx="70" cy="46" r="4" fill="rgba(255,255,255,0.28)" />
        </svg>

        {/* Percentage readout */}
        <div className="lf-pct" aria-hidden="true">
          {Math.round(progress)}<span className="lf-pct-sign">%</span>
        </div>
      </div>

      <p className="lf-label">
        Authenticating Admin<span className="lf-dots" aria-hidden="true"><span>.</span><span>.</span><span>.</span></span>
      </p>
    </div>
  );
};

export default LiquidFillLoader;
