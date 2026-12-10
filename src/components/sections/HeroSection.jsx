import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { SITE_CONFIG } from '../../config/siteConfig';
import { HeroParticleCanvas } from '../scene/HeroParticleCanvas';

/**
 * Full-viewport hero opening centering the luminous white point-cloud sculpture,
 * concentric green fragment orbits, Chintan Nakum's introduction, See My Work, and Download CV CTAs.
 */
export function HeroSection({ reducedMotion }) {
  const heroRef = useRef(null);
  const glassRef = useRef(null);
  const {
    statusText,
    greeting,
    headlineLines,
    subtitle,
    primaryCtaLabel,
    primaryCtaHref,
    resumeLabel,
    resumeUrl,
    resumeFilename,
  } = SITE_CONFIG.hero;

  useEffect(() => {
    const container = glassRef.current;
    if (!container || reducedMotion) return undefined;

    const ctx = gsap.context(() => {
      const items = container.querySelectorAll('[data-hero-reveal]');
      if (!items.length) return;
      gsap.from(items, {
        y: 22,
        opacity: 0,
        duration: 0.78,
        stagger: 0.085,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, glassRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleCtaClick = (e) => {
    if (!primaryCtaHref.startsWith('#')) return;
    e.preventDefault();
    const target = document.querySelector(primaryCtaHref);
    if (!target) return;
    if (window.__lenis) {
      window.__lenis.scrollTo(target, { duration: 1.2 });
    } else {
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <section id="top" ref={heroRef} className="hero" aria-label="Introduction">
      <HeroParticleCanvas containerRef={heroRef} reducedMotion={reducedMotion} />

      <div ref={glassRef} className="hero-glass">
        <div className="hero-status-pill" data-hero-reveal>
          <span className="hero-status-dot" aria-hidden="true" />
          <span>{statusText}</span>
        </div>

        <p className="hero-greeting" data-hero-reveal>
          {greeting}
        </p>

        <h1 className="hero-title" data-testid="hero-heading" data-hero-reveal>
          {headlineLines[0]}
          <br />
          <em className="hero-title-accent">{headlineLines[1]}</em>
        </h1>

        <p className="hero-subtitle" data-hero-reveal>
          {subtitle}
        </p>

        <div className="hero-cta-row" data-hero-reveal>
          <a
            href={primaryCtaHref}
            onClick={handleCtaClick}
            id="explore-work-btn"
            data-testid="hero-view-work"
            className="primary-btn"
          >
            <span>{primaryCtaLabel}</span>
            <svg
              className="primary-btn-arrow"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <polyline points="19 12 12 19 5 12" />
            </svg>
          </a>

          <a
            href={resumeUrl}
            download={resumeFilename}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="hero-download-cv"
            className="secondary-btn"
          >
            <span>{resumeLabel}</span>
            <svg
              className="download-cv-icon"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
