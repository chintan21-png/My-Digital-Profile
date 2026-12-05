import { useEffect, useRef } from 'react';
import { useLenis } from 'lenis/react';
import { LuArrowUp } from 'react-icons/lu';
import { NAV_BRAND, SOCIAL_LINKS } from '../../../data/navigation';
import { SCENE_HUD } from '../../../data/sceneConfig';
import { subscribeScroll } from '../../../utils/scrollProgressStore';
import TechText from '../../ui/TechText';

export const Footer = () => {
  const footerRef = useRef(null);
  const progressCircleRef = useRef(null);
  const lenis = useLenis();

  useEffect(() => {
    return subscribeScroll((s) => {
      const circle = progressCircleRef.current;
      if (!circle) return;
      const dashOffset = Math.max(0, Math.min(1, 1 - s.progress));
      circle.style.strokeDashoffset = dashOffset.toFixed(4);
    });
  }, []);

  const scrollToTop = () => {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.2 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer
      ref={footerRef}
      data-testid="footer"
      className="relative z-10 overflow-hidden border-t border-white/10 bg-[#041218]/90 px-6 pb-20 pt-10 sm:pb-16 sm:pt-12 md:pt-14 lg:px-20 font-cabinet text-white"
    >
      {/* Closing narrative message */}
      <div className="mx-auto max-w-7xl text-center mb-4">
        <p className="font-mono text-xs uppercase tracking-[0.26em] text-cyan-300/85">
          {SCENE_HUD.endingThanks}
        </p>
      </div>

      {/* Interactive TechText Typography adapted to nocturnal teal finale */}
      <div className="relative w-full h-[150px] sm:h-[190px] md:h-[230px] lg:h-[260px] select-none flex items-center justify-center">
        <TechText
          text={NAV_BRAND.name.toUpperCase().replace(' ', '\u00A0\u00A0\u00A0')}
          fontFamily="'Panchang', -apple-system, BlinkMacSystemFont, sans-serif"
          fontWeight={800}
          fontSize={160}
          letterSpacing={0.08}
          color="#F8FAFC"
          accentColor="#38BDF8"
          reveal="letter"
          dashLength={4}
          dashGap={2}
          specks={15}
          intro="none"
          introDuration={2}
          clickKick
          guides={false}
        />
      </div>

      {/* Bottom Bar */}
      <div className="mt-4 sm:mt-6 flex flex-col items-center justify-between gap-6 border-t border-white/10 pt-6 md:flex-row">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/60 text-center md:text-left">
          © {currentYear} {NAV_BRAND.name} — Ahmedabad, IN
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">
            React · Three.js · GSAP · Lenis
          </p>
          <span className="hidden sm:inline text-white/25 font-mono text-[10px]">·</span>
          <div className="flex items-center gap-4">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.name}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                aria-label={item.ariaLabel}
                className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/70 transition-colors hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 rounded"
              >
                {item.name}
              </a>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={scrollToTop}
            data-testid="back-to-top"
            aria-label="Back to top"
            className="group relative flex size-14 items-center justify-center rounded-full border border-white/15 bg-[#061b23]/80 transition-colors duration-300 hover:border-cyan-300 cursor-pointer shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <svg
              viewBox="0 0 56 56"
              className="absolute inset-0 size-full -rotate-90 pointer-events-none"
              aria-hidden="true"
            >
              <circle
                cx="28"
                cy="28"
                r="25"
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="2"
              />
              <circle
                ref={progressCircleRef}
                cx="28"
                cy="28"
                r="25"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2"
                strokeLinecap="round"
                pathLength="1"
                strokeDasharray="1, 1"
                strokeDashoffset="1"
                className="transition-[stroke-dashoffset] duration-150 ease-out"
              />
            </svg>

            <LuArrowUp
              className="size-4 text-white transition-transform duration-300 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
