import { useEffect, useRef, useState } from 'react';
import { SITE_CONFIG } from '../../config/siteConfig';

const ORBIT_FLECKS = [
  { x: 210, y: 24, size: 5.5, rot: 12, opacity: 0.9 },
  { x: 326, y: 66, size: 6.5, rot: 48, opacity: 0.72 },
  { x: 392, y: 184, size: 5, rot: 82, opacity: 0.85 },
  { x: 356, y: 318, size: 6.5, rot: 135, opacity: 0.65 },
  { x: 242, y: 392, size: 5.5, rot: 170, opacity: 0.88 },
  { x: 102, y: 362, size: 6, rot: 214, opacity: 0.7 },
  { x: 28, y: 248, size: 5, rot: 256, opacity: 0.82 },
  { x: 64, y: 108, size: 6.5, rot: 310, opacity: 0.76 },
  { x: 152, y: 92, size: 4.5, rot: 34, opacity: 0.78 },
  { x: 330, y: 238, size: 4.5, rot: 112, opacity: 0.74 },
  { x: 204, y: 338, size: 4, rot: 192, opacity: 0.68 },
  { x: 90, y: 210, size: 4.5, rot: 282, opacity: 0.75 },
];

// Normalized 0..1 progress windows matching cursive letter order "Chintan."
const STROKE_WINDOWS = [
  [0.02, 0.28], // C
  [0.2, 0.42],  // h
  [0.37, 0.5],  // i
  [0.46, 0.64], // n
  [0.58, 0.72], // t
  [0.67, 0.84], // a
  [0.78, 0.92], // n
];

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);

/**
 * First-load full-screen signature preloader rendering "Chintan." with its
 * cherry-red terminal dot inside rotating emerald particle orbits, matching
 * dark and light portfolio themes without interfering with the underlying WebGL canvas.
 */
export function InitialLoader({ reducedMotion, onComplete }) {
  const [exiting, setExiting] = useState(false);
  const strokeRefs = useRef([]);
  const tittleRef = useRef(null);
  const redDotRef = useRef(null);
  const percentRef = useRef(null);
  const phaseRef = useRef(null);
  const fillRef = useRef(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const applySignatureFrame = (t) => {
      STROKE_WINDOWS.forEach(([s, e], idx) => {
        const el = strokeRefs.current[idx];
        if (!el) return;
        const p = easeOutCubic((t - s) / (e - s));
        el.style.strokeDashoffset = String((100 * (1 - p)).toFixed(2));
      });

      if (tittleRef.current) {
        const tp = easeOutCubic((t - 0.44) / 0.16);
        tittleRef.current.style.opacity = String(tp.toFixed(3));
        tittleRef.current.style.transform = `scale(${(0.35 + 0.65 * tp).toFixed(3)})`;
      }

      if (redDotRef.current) {
        const rp = clamp01((t - 0.85) / 0.15);
        const scale =
          rp <= 0
            ? 0
            : rp < 0.7
              ? (rp / 0.7) * 1.36
              : 1.36 - 0.36 * ((rp - 0.7) / 0.3);
        redDotRef.current.style.opacity = String(Math.min(1, rp * 1.6).toFixed(3));
        redDotRef.current.style.transform = `scale(${scale.toFixed(3)})`;
      }
    };

    if (reducedMotion) {
      applySignatureFrame(1);
      if (percentRef.current) percentRef.current.textContent = '100%';
      if (fillRef.current) fillRef.current.style.transform = 'scaleX(1)';
      const quickTimer = window.setTimeout(() => {
        onCompleteRef.current?.();
      }, 220);
      return () => window.clearTimeout(quickTimer);
    }

    let cancelled = false;
    let rafId = 0;
    let exitTimer = 0;
    let unmountTimer = 0;
    const minDuration = 1050;
    let virtualElapsed = 0;
    let prevNow = 0;

    let fontsSettled = false;
    Promise.race([
      document.fonts?.ready || Promise.resolve(),
      new Promise((resolve) => window.setTimeout(resolve, 1200)),
    ]).then(() => {
      fontsSettled = true;
    });

    // Hard safety guard so background throttling or font delays can never stall the loader
    const safetyTimer = window.setTimeout(() => {
      if (cancelled) return;
      setExiting(true);
      unmountTimer = window.setTimeout(() => {
        if (!cancelled) onCompleteRef.current?.();
      }, 480);
    }, 2600);

    const step = (now) => {
      if (cancelled) return;
      const dt = prevNow ? Math.min(34, Math.max(0, now - prevNow)) : 16;
      prevNow = now;
      virtualElapsed += dt;

      const linearT = Math.min(1, virtualElapsed / minDuration);
      const progressT = 1 - Math.pow(1 - linearT, 1.5);
      const pct = Math.min(fontsSettled && linearT >= 1 ? 100 : 99, Math.round(progressT * 100));

      applySignatureFrame(progressT);

      if (percentRef.current) {
        percentRef.current.textContent = `${String(pct).padStart(2, '0')}%`;
      }
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${Math.max(0.02, pct / 100)})`;
      }
      if (phaseRef.current) {
        if (pct < 36) {
          phaseRef.current.textContent = 'Initializing 3D Canvas';
        } else if (pct < 84) {
          phaseRef.current.textContent = 'Calibrating Particle Orbits';
        } else {
          phaseRef.current.textContent = 'Entering Portfolio';
        }
      }

      if (linearT >= 1 && fontsSettled) {
        window.clearTimeout(safetyTimer);
        applySignatureFrame(1);
        if (percentRef.current) percentRef.current.textContent = '100%';
        if (fillRef.current) fillRef.current.style.transform = 'scaleX(1)';
        exitTimer = window.setTimeout(() => {
          if (cancelled) return;
          setExiting(true);
          unmountTimer = window.setTimeout(() => {
            if (!cancelled) onCompleteRef.current?.();
          }, 480);
        }, 70);
        return;
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(safetyTimer);
      window.clearTimeout(exitTimer);
      window.clearTimeout(unmountTimer);
    };
  }, [reducedMotion]);

  return (
    <div
      className={`initial-loader ${exiting ? 'is-exiting' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={`Loading ${SITE_CONFIG.brand.name} portfolio`}
      data-testid="initial-loader"
    >
      <div className="initial-loader-ambient" aria-hidden="true" />

      <div className="initial-loader-corners" aria-hidden="true">
        <span>{SITE_CONFIG.brand.name}</span>
        <span>Portfolio · 2026</span>
      </div>

      <div className="initial-loader-stage">
        <svg
          className="loader-orbit-svg"
          viewBox="0 0 420 420"
          fill="none"
          aria-hidden="true"
        >
          <g className="loader-orbit-outer">
            <circle
              cx="210"
              cy="210"
              r="188"
              stroke="var(--accent)"
              strokeOpacity="0.28"
              strokeWidth="1.2"
              strokeDasharray="4 14"
            />
            <circle
              cx="210"
              cy="210"
              r="188"
              stroke="var(--accent)"
              strokeOpacity="0.6"
              strokeWidth="1.5"
              strokeDasharray="56 320"
              strokeLinecap="round"
            />
            {ORBIT_FLECKS.slice(0, 8).map((f, idx) => (
              <polygon
                key={idx}
                points={`${f.x},${f.y - f.size} ${f.x - f.size * 0.85},${f.y + f.size * 0.72} ${f.x + f.size * 0.85},${f.y + f.size * 0.72}`}
                fill="var(--accent)"
                opacity={f.opacity}
                transform={`rotate(${f.rot} ${f.x} ${f.y})`}
              />
            ))}
          </g>

          <g className="loader-orbit-inner">
            <circle
              cx="210"
              cy="210"
              r="136"
              stroke="var(--accent)"
              strokeOpacity="0.24"
              strokeWidth="1"
              strokeDasharray="2 10"
            />
            {ORBIT_FLECKS.slice(8).map((f, idx) => (
              <polygon
                key={idx}
                points={`${f.x},${f.y - f.size} ${f.x - f.size * 0.85},${f.y + f.size * 0.72} ${f.x + f.size * 0.85},${f.y + f.size * 0.72}`}
                fill="var(--accent)"
                opacity={f.opacity}
                transform={`rotate(${f.rot} ${f.x} ${f.y})`}
              />
            ))}
          </g>

          <line x1="210" y1="8" x2="210" y2="26" stroke="var(--line)" strokeWidth="1" />
          <line x1="210" y1="394" x2="210" y2="412" stroke="var(--line)" strokeWidth="1" />
          <line x1="8" y1="210" x2="26" y2="210" stroke="var(--line)" strokeWidth="1" />
          <line x1="394" y1="210" x2="412" y2="210" stroke="var(--line)" strokeWidth="1" />
        </svg>

        <div className="loader-core-content">
          <svg
            className="loader-signature-svg"
            viewBox="0 0 640 180"
            fill="none"
            aria-hidden="true"
          >
            <path
              ref={(el) => {
                strokeRefs.current[0] = el;
              }}
              pathLength="100"
              strokeDasharray="100"
              strokeDashoffset={reducedMotion ? 0 : 100}
              d="M 152 46 C 162 28, 152 14, 128 14 C 94 14, 52 46, 32 88 C 14 126, 28 158, 70 158 C 108 158, 146 134, 174 106"
              stroke="var(--accent)"
              strokeWidth="14"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              ref={(el) => {
                strokeRefs.current[1] = el;
              }}
              pathLength="100"
              strokeDasharray="100"
              strokeDashoffset={reducedMotion ? 0 : 100}
              d="M 184 114 C 206 88, 232 42, 240 24 C 226 52, 206 98, 198 124 C 212 96, 234 86, 246 92 C 256 98, 246 122, 256 126 C 266 130, 280 112, 290 96"
              stroke="var(--accent)"
              strokeWidth="9.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              ref={(el) => {
                strokeRefs.current[2] = el;
              }}
              pathLength="100"
              strokeDasharray="100"
              strokeDashoffset={reducedMotion ? 0 : 100}
              d="M 290 96 L 282 126 C 288 128, 300 114, 314 96"
              stroke="var(--accent)"
              strokeWidth="9.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle
              ref={tittleRef}
              className="loader-sig-tittle"
              cx="298"
              cy="70"
              r="6"
              fill="var(--accent)"
            />
            <path
              ref={(el) => {
                strokeRefs.current[3] = el;
              }}
              pathLength="100"
              strokeDasharray="100"
              strokeDashoffset={reducedMotion ? 0 : 100}
              d="M 314 96 L 304 126 M 308 106 C 318 90, 336 86, 344 94 C 350 100, 342 122, 352 126 C 362 128, 376 112, 390 88"
              stroke="var(--accent)"
              strokeWidth="9.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              ref={(el) => {
                strokeRefs.current[4] = el;
              }}
              pathLength="100"
              strokeDasharray="100"
              strokeDashoffset={reducedMotion ? 0 : 100}
              d="M 402 48 L 382 118 C 380 128, 392 130, 408 118 M 378 82 L 414 78"
              stroke="var(--accent)"
              strokeWidth="9.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              ref={(el) => {
                strokeRefs.current[5] = el;
              }}
              pathLength="100"
              strokeDasharray="100"
              strokeDashoffset={reducedMotion ? 0 : 100}
              d="M 454 96 C 444 86, 424 92, 416 108 C 408 124, 422 132, 438 122 C 448 116, 456 102, 458 92 C 454 108, 454 124, 464 126 C 474 128, 486 112, 496 96"
              stroke="var(--accent)"
              strokeWidth="9.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              ref={(el) => {
                strokeRefs.current[6] = el;
              }}
              pathLength="100"
              strokeDasharray="100"
              strokeDashoffset={reducedMotion ? 0 : 100}
              d="M 496 96 L 486 126 M 490 106 C 500 90, 518 86, 526 94 C 532 100, 526 120, 536 126 C 546 130, 560 116, 568 104"
              stroke="var(--accent)"
              strokeWidth="9.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle
              ref={redDotRef}
              className="loader-sig-red-dot"
              cx="586"
              cy="122"
              r="9"
              fill="#EF2B2D"
            />
          </svg>

          <p className="loader-role-label">{SITE_CONFIG.brand.role}</p>

          <div className="loader-telemetry">
            <div className="loader-telemetry-row">
              <span className="loader-phase-label">
                <span className="hero-status-dot" aria-hidden="true" />
                <span ref={phaseRef}>Initializing 3D Canvas</span>
              </span>
              <span ref={percentRef} className="loader-percent">
                00%
              </span>
            </div>

            <div className="loader-bar-track" aria-hidden="true">
              <div ref={fillRef} className="loader-bar-fill" />
            </div>
          </div>
        </div>
      </div>

      <div className="initial-loader-corners initial-loader-corners--bottom" aria-hidden="true">
        <span>Full-Stack Engineering</span>
        <span>Interactive Experience</span>
      </div>
    </div>
  );
}
