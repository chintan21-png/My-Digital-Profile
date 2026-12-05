import { useEffect, useRef } from 'react';
import { SCENE_CHAPTERS, SCENE_HUD } from '../../data/sceneConfig';
import { subscribeScroll } from '../../utils/scrollProgressStore';

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function lerpColorCss(hexA, hexB, t) {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Pure CSS + SVG non-WebGL fallback & immediate first-paint backdrop.
 * Subscribes directly to scrollProgressStore via DOM refs (zero React re-renders per scroll frame)
 * so the complete color & spatial chapter sequence works smoothly even without WebGL.
 */
export function CinematicFallbackBackdrop({ webglActive = false, reducedMotion = false }) {
  const rootRef = useRef(null);
  const warpRef = useRef(null);
  const glowRef = useRef(null);
  const archRef = useRef(null);

  useEffect(() => {
    const unsubscribe = subscribeScroll((s) => {
      const root = rootRef.current;
      if (!root) return;

      const c0 = SCENE_CHAPTERS[s.fromIndex] || SCENE_CHAPTERS[0];
      const c1 = SCENE_CHAPTERS[s.toIndex] || c0;
      const t = s.localT;

      const bgCol = lerpColorCss(c0.bgHex, c1.bgHex, t);
      const fogCol = lerpColorCss(c0.fogHex, c1.fogHex, t);
      const rimCol = lerpColorCss(c0.rimHex, c1.rimHex, t);

      if (!webglActive) {
        root.style.background = `radial-gradient(circle at 50% 38%, ${fogCol} 0%, ${bgCol} 78%)`;
      } else {
        root.style.background = 'transparent';
      }

      if (glowRef.current) {
        glowRef.current.style.opacity = webglActive ? '0' : '0.45';
        glowRef.current.style.background = `radial-gradient(ellipse 65% 45% at 50% 42%, ${rimCol}, transparent 72%)`;
      }

      if (archRef.current) {
        archRef.current.style.opacity = webglActive ? '0' : '0.24';
        const parallaxY = (s.progress * -40).toFixed(1);
        archRef.current.style.transform = `translate3d(0, ${parallaxY}px, 0)`;
      }

      if (warpRef.current) {
        // Subtle GPU vertical slit-scan sheen during transitions for fallback / mobile
        const warpAlpha = reducedMotion ? 0 : Math.min(0.45, s.warpIntensity * (webglActive ? 0.25 : 0.65));
        warpRef.current.style.opacity = warpAlpha.toFixed(3);
      }
    });

    return unsubscribe;
  }, [webglActive, reducedMotion]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-webgl-fallback={!webglActive ? 'true' : 'false'}
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
      style={{
        background: webglActive
          ? 'transparent'
          : `radial-gradient(circle at 50% 38%, ${SCENE_CHAPTERS[0].fogHex} 0%, ${SCENE_CHAPTERS[0].bgHex} 78%)`,
      }}
    >
      {/* Atmospheric horizon glow for non-WebGL / loading state */}
      <div
        ref={glowRef}
        className="absolute inset-0 transition-opacity duration-300"
        style={{ opacity: webglActive ? 0 : 0.45 }}
      />

      {/* Architectural CSS grid & truss depth silhouette when WebGL is inactive */}
      <div
        ref={archRef}
        className="absolute -inset-x-6 -top-12 -bottom-24 will-change-transform"
        style={{
          opacity: webglActive ? 0 : 0.24,
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '84px 84px',
          maskImage: 'radial-gradient(ellipse 75% 70% at 50% 45%, black 35%, transparent 88%)',
        }}
      />

      {/* Vertical slit-scan chromatic veil during inter-chapter transitions */}
      <div
        ref={warpRef}
        className="absolute inset-0"
        style={{
          opacity: 0,
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(56,189,248,0.14) 0px, rgba(255,255,255,0.06) 2px, transparent 4px, transparent 18px)',
        }}
      />

      {!webglActive && <span className="sr-only">{SCENE_HUD.fallbackNotice}</span>}
    </div>
  );
}

export default CinematicFallbackBackdrop;
