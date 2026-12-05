import { useEffect, useRef } from 'react';
import { PORTFOLIO_DATA } from '../../data/portfolioData';
import { ScrollReveal } from '../common/ScrollReveal';
import { subscribeScroll } from '../../utils/scrollProgressStore';
import { prefersReducedMotion } from '../../utils/deviceTier';

const renderHighlightedDescription = (text, highlights = []) => {
  if (!text) return null;
  if (!highlights || highlights.length === 0) return text;

  const escaped = highlights
    .filter(Boolean)
    .map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  if (escaped.length === 0) return text;

  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part, index) => {
    const isHighlight = highlights.some(
      (h) => h.toLowerCase() === part.toLowerCase()
    );

    if (isHighlight) {
      return (
        <span key={index} className="italic font-medium text-amber-300 transition-colors">
          {part}
        </span>
      );
    }
    return part;
  });
};

export const Experience = () => {
  const { experience, experienceSummary } = PORTFOLIO_DATA;

  const summary = experienceSummary || {
    badge: '(Career)',
    titlePrefix: 'Where I’ve',
    titleAccent: 'been',
    description:
      'Hands-on experience across internships, full-stack client development, and modern web applications — always close to the metal of the interface.',
    range: '2025 → Today',
  };

  const timelineRef = useRef(null);
  const lineElRef = useRef(null);

  // Zero-rerender scroll tracking to animate the vertical timeline scale line smoothly
  useEffect(() => {
    const lineEl = lineElRef.current;
    if (!lineEl) return undefined;

    if (prefersReducedMotion()) {
      lineEl.style.transform = 'scaleY(1)';
      return undefined;
    }

    const updateLine = () => {
      const container = timelineRef.current;
      if (!container || !lineElRef.current) return;

      const rect = container.getBoundingClientRect();
      const windowHeight = window.innerHeight || 800;
      const startTrigger = windowHeight * 0.88;
      const scrolledDistance = startTrigger - rect.top;
      const totalDistance = Math.max(rect.height, 1);
      const progress = Math.min(1, Math.max(0, scrolledDistance / totalDistance));

      lineElRef.current.style.transform = `scaleY(${progress.toFixed(4)})`;
    };

    const unsub = subscribeScroll(updateLine);
    window.addEventListener('resize', updateLine, { passive: true });
    updateLine();

    return () => {
      unsub();
      window.removeEventListener('resize', updateLine);
    };
  }, []);

  return (
    <section
      id="experience"
      data-testid="experience"
      className="relative w-full px-6 py-24 md:px-12 md:py-32 lg:px-20"
    >
      <div className="relative z-10 mx-auto max-w-7xl grid gap-16 lg:grid-cols-[1fr_1.35fr] lg:gap-24">
        {/* Left Column: Sticky Career Header */}
        <div className="self-start lg:sticky lg:top-28 rounded-3xl border border-amber-300/15 bg-[#1a0d0a]/88 p-6 sm:p-8 shadow-xl [transform:translateZ(0)]">
          <ScrollReveal direction="up" distance="16px" duration={600}>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-amber-300">
              {summary.badge}
            </p>
          </ScrollReveal>

          <ScrollReveal direction="up" distance="20px" duration={700} delay={80}>
            <div className="mt-4 font-sora text-[clamp(2.4rem,5vw,4.5rem)] font-bold leading-[1.04] tracking-[-0.03em] text-white">
              <span>
                {summary.titlePrefix}{' '}
                <span className="serif-accent font-normal text-amber-300">
                  {summary.titleAccent}
                </span>
              </span>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="up" distance="20px" duration={700} delay={160}>
            <div className="mt-6 max-w-sm">
              <p className="font-sora font-normal text-base leading-relaxed text-amber-100/80">
                {summary.description}
              </p>
              <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-amber-200/60">
                {summary.range}
              </p>
            </div>
          </ScrollReveal>
        </div>

        {/* Right Column: Interactive Timeline */}
        <div
          ref={timelineRef}
          className="relative"
          data-testid="experience-timeline"
        >
          {/* Vertical Timeline Track & Dynamic Scale Line */}
          <div
            className="absolute bottom-0 left-[5px] top-0 w-px bg-white/15 md:left-1/2 md:-translate-x-1/2"
            aria-hidden="true"
          >
            <div
              ref={lineElRef}
              className="h-full w-full origin-top bg-gradient-to-b from-amber-300 via-orange-400 to-cyan-300 will-change-transform"
              data-testid="experience-line"
              style={{ transform: 'scaleY(0)' }}
            />
          </div>

          {experience.map((item, idx) => {
            const isEven = idx % 2 === 0;
            const tags = item.technologies || item.skills || item.tags || [];
            const mobileDelay = Math.min(idx * 80, 240);

            return (
              <div
                key={idx}
                className={`relative pb-14 pl-8 sm:pl-10 md:w-1/2 md:pl-0 last:pb-0 ${isEven ? 'md:pr-12' : 'md:ml-auto md:pl-12'
                  }`}
              >
                <span
                  className={`absolute left-0 top-6 size-[11px] rounded-full border-2 border-amber-300 bg-[#1a0d0a] transition-all duration-300 ${isEven ? 'md:left-auto md:-right-[5px]' : 'md:-left-[5px]'
                    }`}
                  aria-hidden="true"
                />

                <ScrollReveal
                  direction="up"
                  distance="20px"
                  duration={650}
                  delay={mobileDelay}
                >
                  <div
                    data-testid={`experience-entry-${idx}`}
                    className="rounded-2xl border border-amber-200/15 bg-[#160b09]/88 p-5 sm:p-6 shadow-xl transition-colors hover:border-amber-300/35"
                  >
                    <span className="inline-block rounded-full border border-amber-300/25 bg-amber-400/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-amber-200">
                      {item.period}
                    </span>

                    <h3 className="mt-4 font-sora text-xl sm:text-2xl font-bold tracking-tight text-white">
                      {item.role}
                    </h3>

                    <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-amber-300">
                      {item.company}
                    </p>

                    <p className="mt-3 max-w-md font-sora text-sm sm:text-[14.5px] lg:text-[15px] font-normal leading-relaxed text-amber-50/80">
                      {renderHighlightedDescription(item.description, item.highlights)}
                    </p>

                    {tags.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {tags.map((tag, tagIdx) => (
                          <span
                            key={tagIdx}
                            className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-amber-100/85"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </ScrollReveal>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Experience;
