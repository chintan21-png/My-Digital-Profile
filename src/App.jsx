import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { Navbar } from './components/layout/Navbar';
import { SmoothScroll } from './components/common/SmoothScroll';
import { Loader } from './components/common/Loader';
import { Hero } from './components/sections/Hero';
import { CinematicFallbackBackdrop } from './components/scene/CinematicFallbackBackdrop';
import { CinematicHud } from './components/scene/CinematicHud';
import { isWebGLAvailable, prefersReducedMotion } from './utils/deviceTier';

// Lazy-load the WebGL 3D world so initial HTML & Hero text paint without blocking on Three.js
const CinematicWorldCanvas = lazy(() =>
  import('./components/scene/CinematicWorldCanvas')
);

// Lazy-loading lower content sections for code-splitting with height-preserving skeletons
const Work = lazy(() => import('./components/sections/Work'));
const About = lazy(() => import('./components/sections/About'));
const Experience = lazy(() => import('./components/sections/Experience'));
const Skills = lazy(() => import('./components/sections/Skills'));
const Contact = lazy(() => import('./components/sections/Contact'));
const Footer = lazy(() => import('./components/layout/Footer/Footer'));

// Section Loading Skeleton Fallback preserving document height for reload-at-progress
const SectionSkeleton = ({ minHeight = 'min-h-[680px]' }) => (
  <div className={`mx-auto max-w-7xl px-4 py-14 sm:py-16 lg:py-20 ${minHeight} animate-pulse`}>
    <div className="h-4 w-28 rounded-full bg-white/15 mb-4" />
    <div className="h-8 w-64 rounded-xl bg-white/15 mb-8" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="h-56 rounded-3xl bg-white/10" />
      <div className="h-56 rounded-3xl bg-white/10" />
      <div className="h-56 rounded-3xl bg-white/10" />
    </div>
  </div>
);

const App = () => {
  const [isLoading, setIsLoading] = useState(() => {
    try {
      return !sessionStorage.getItem('cn_intro_seen');
    } catch {
      return true;
    }
  });
  const [webglReady, setWebglReady] = useState(false);
  const [webglSupported] = useState(() => isWebGLAvailable());
  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion());

  useEffect(() => {
    const mql = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mql) return undefined;
    const onChange = (e) => setReducedMotion(e.matches);
    mql.addEventListener?.('change', onChange);
    return () => mql.removeEventListener?.('change', onChange);
  }, []);

  const handleCanvasReady = useCallback((ok) => {
    setWebglReady(Boolean(ok));
  }, []);

  return (
    <>
      {isLoading && <Loader onFinish={() => setIsLoading(false)} />}
      <SmoothScroll>
        <div className="relative min-h-screen text-white selection:bg-cyan-400/25 selection:text-cyan-100 flex flex-col font-cabinet">
          {/* Skip link for keyboard navigation */}
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:rounded-full focus:bg-cyan-400 focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-bold focus:text-slate-950 focus:shadow-lg"
          >
            Skip to main content
          </a>

          {/* Fixed full-screen 3D World + Non-WebGL CSS fallback */}
          {webglSupported && (
            <Suspense fallback={null}>
              <CinematicWorldCanvas onReady={handleCanvasReady} />
            </Suspense>
          )}
          <CinematicFallbackBackdrop
            webglActive={webglSupported && webglReady}
            reducedMotion={reducedMotion}
          />

          {/* Top Floating Adaptive Navbar */}
          <Navbar />

          {/* Main Content Sections layered seamlessly over the 3D scroll world */}
          <main id="main-content" className="relative z-10 flex-1">
            <Hero />

            <Suspense fallback={<SectionSkeleton minHeight="min-h-[720px]" />}>
              <Work />
            </Suspense>

            <Suspense fallback={<SectionSkeleton minHeight="min-h-[840px]" />}>
              <About />
            </Suspense>

            <Suspense fallback={<SectionSkeleton minHeight="min-h-[700px]" />}>
              <Experience />
            </Suspense>

            <Suspense fallback={<SectionSkeleton minHeight="min-h-[540px]" />}>
              <Skills />
            </Suspense>

            <Suspense fallback={<SectionSkeleton minHeight="min-h-[440px]" />}>
              <Contact />
            </Suspense>
          </main>

          {/* Footer */}
          <Suspense fallback={<div className="relative z-10 h-24 bg-[#05151b]/70" />}>
            <Footer />
          </Suspense>

          {/* Minimal Scroll-Progress Dial & Chapter HUD */}
          <CinematicHud />
        </div>
      </SmoothScroll>
    </>
  );
};

export default App;
