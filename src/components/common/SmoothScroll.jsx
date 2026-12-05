import { useEffect } from 'react';
import { ReactLenis, useLenis } from 'lenis/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import 'lenis/dist/lenis.css';
import {
  evaluateScroll,
  initScrollProgressStore,
  refreshScrollAnchors,
} from '../../utils/scrollProgressStore';

/**
 * Synchronization bridge between Lenis, GSAP ScrollTrigger, and the 3D scroll world store.
 * Disables GSAP lagSmoothing so Lenis momentum never experiences frame-catchup jumps.
 */
function LenisGsapSync() {
  const lenis = useLenis();

  useEffect(() => {
    const cleanupStore = initScrollProgressStore();
    return cleanupStore;
  }, []);

  useEffect(() => {
    if (!lenis) return;

    gsap.registerPlugin(ScrollTrigger);
    gsap.ticker.lagSmoothing(0);

    // Synchronize Lenis scroll updates with GSAP ScrollTrigger & 3D scene store on the exact same tick
    const handleScroll = (e) => {
      ScrollTrigger.update();
      evaluateScroll(typeof e?.scroll === 'number' ? e.scroll : window.scrollY, false, true);
    };
    lenis.on('scroll', handleScroll);

    const handleTicker = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(handleTicker);

    window.__lenis = lenis;

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        lenis.resize();
        ScrollTrigger.refresh();
        refreshScrollAnchors();
      });
    }

    return () => {
      lenis.off('scroll', handleScroll);
      gsap.ticker.remove(handleTicker);
      if (window.__lenis === lenis) {
        delete window.__lenis;
      }
    };
  }, [lenis]);

  return null;
}

/**
 * SmoothScroll component wrapping the application with Lenis smooth scrolling.
 * Uses responsive wheel lerp on desktop/laptop and native OS touch momentum on mobile.
 */
export const SmoothScroll = ({ children }) => {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.14,
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 0.95,
        touchMultiplier: 1,
        autoRaf: false,
        anchors: {
          offset: -90,
        },
      }}
    >
      <LenisGsapSync />
      {children}
    </ReactLenis>
  );
};

export default SmoothScroll;
