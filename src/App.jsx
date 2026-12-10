import { useState, useEffect, useCallback } from 'react';
import { SmoothScroll } from './components/common/SmoothScroll';
import { InitialLoader } from './components/common/InitialLoader';
import { Navbar } from './components/layout/Navbar';
import { HeroSection } from './components/sections/HeroSection';
import { AboutSection } from './components/sections/AboutSection';
import { WorkSection } from './components/sections/WorkSection';
import { ExperienceSection } from './components/sections/ExperienceSection';
import { ProcessSection } from './components/sections/ProcessSection';
import { SkillsSection } from './components/sections/SkillsSection';
import { NarrativeSection } from './components/sections/NarrativeSection';
import { FooterSection } from './components/sections/FooterSection';
import { SITE_CONFIG } from './config/siteConfig';
import { prefersReducedMotion } from './utils/deviceTier';

function getInitialTheme() {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'light' || attr === 'dark') return attr;
  }
  return SITE_CONFIG.brand.defaultTheme;
}

export function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);
  const [showLoader, setShowLoader] = useState(true);

  const handleLoaderComplete = useCallback(() => {
    setShowLoader(false);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('portfolio_theme', theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme]);

  useEffect(() => {
    const mql = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mql) return undefined;
    const onChange = (e) => setReducedMotion(e.matches);
    mql.addEventListener?.('change', onChange);
    return () => mql.removeEventListener?.('change', onChange);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  useEffect(() => {
    const rawHash = window.location.hash;
    if (!rawHash) return;
    const target = rawHash.length > 1 ? document.querySelector(rawHash) : null;
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    if (target) {
      requestAnimationFrame(() => {
        if (window.__lenis) {
          window.__lenis.scrollTo(target, { duration: 1.0 });
        } else {
          target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        }
      });
    }
  }, [reducedMotion]);

  const handleSkipToMain = useCallback(() => {
    const main = document.getElementById('main-content');
    if (!main) return;
    main.focus({ preventScroll: true });
    main.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [reducedMotion]);

  return (
    <SmoothScroll reducedMotion={reducedMotion}>
      {showLoader && <InitialLoader reducedMotion={reducedMotion} onComplete={handleLoaderComplete} />}

      <button type="button" onClick={handleSkipToMain} className="skip-link">
        Skip to main content
      </button>

      <Navbar theme={theme} onToggleTheme={toggleTheme} />

      <div className="main-wrapper">
        <main id="main-content" tabIndex={-1}>
          <HeroSection reducedMotion={reducedMotion} />
          <AboutSection />
          <WorkSection reducedMotion={reducedMotion} />
          <ExperienceSection />
          <ProcessSection reducedMotion={reducedMotion} />
          <SkillsSection />
          <NarrativeSection reducedMotion={reducedMotion} />
        </main>
        <FooterSection reducedMotion={reducedMotion} />
      </div>
    </SmoothScroll>
  );
}

export default App;
