import { useEffect, useState } from 'react';
import { SITE_CONFIG } from '../../config/siteConfig';

/**
 * Fixed top header with Chintan's handwritten emerald wordmark at upper left,
 * section anchors on desktop, verified dark/light theme toggle, and Let's Talk CTA.
 */
export function Navbar({ theme, onToggleTheme }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateScrollState = () => {
      const y = window.scrollY || window.pageYOffset || 0;
      const nearBottom = document.documentElement.scrollHeight - window.innerHeight - y < 100;
      setScrolled(y > 20 && !nearBottom);
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollState);
  }, []);

  const handleSectionScroll = (href) => {
    if (!href?.startsWith('#')) return;
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    if (href === '#top') {
      if (window.__lenis) {
        window.__lenis.scrollTo(0, { duration: 1.0 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    const target = document.querySelector(href);
    if (!target) return;
    if (window.__lenis) {
      window.__lenis.scrollTo(target, { duration: 1.1 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header>
      <nav className={`site-nav${scrolled ? ' scrolled' : ''}`} aria-label="Primary navigation">
        <div className="nav-blur-bg" aria-hidden="true">
          <div />
          <div />
          <div />
          <div />
        </div>

        <button
          type="button"
          onClick={() => handleSectionScroll('#top')}
          className="brand-logo-link"
          aria-label={`${SITE_CONFIG.brand.name} — Back to top`}
        >
          <img
            src={SITE_CONFIG.brand.logoPath}
            alt={SITE_CONFIG.brand.logoAlt}
            className="brand-logo-img brand-logo-img--chintan"
            width="160"
            height="46"
          />
        </button>

        <div className="nav-links" role="navigation" aria-label="Section links">
          {SITE_CONFIG.header.navLinks.map((link) => (
            <button
              key={link.href}
              type="button"
              onClick={() => handleSectionScroll(link.href)}
              className="nav-item-link"
            >
              {link.label}
            </button>
          ))}
        </div>

        <div className="nav-right">
          <button
            type="button"
            id="theme-toggle"
            className="theme-toggle"
            aria-label={SITE_CONFIG.header.themeToggleLabel}
            aria-pressed={theme === 'dark'}
            onClick={onToggleTheme}
          >
            <span className="toggle-track">
              <span className="toggle-icon toggle-icon--sun" aria-hidden="true">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              </span>

              <span className="toggle-icon toggle-icon--moon" aria-hidden="true">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="11"
                  height="11"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              </span>

              <span className="toggle-thumb" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSectionScroll(SITE_CONFIG.header.ctaHref)}
            className="contact-trigger"
          >
            {SITE_CONFIG.header.ctaLabel}
          </button>
        </div>
      </nav>
    </header>
  );
}
