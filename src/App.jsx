import { useState, useEffect, useCallback } from 'react';
import { SmoothScroll } from './components/common/SmoothScroll';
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

  return (
    <SmoothScroll reducedMotion={reducedMotion}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar theme={theme} onToggleTheme={toggleTheme} />

      <div className="main-wrapper">
        <main id="main-content">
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
