import { useEffect, useRef, useMemo } from 'react';
import { FiCheckCircle, FiTerminal, FiLayers } from 'react-icons/fi';
import { PORTFOLIO_DATA } from '../../data/portfolioData';
import { SCENE_HUD } from '../../data/sceneConfig';
import { ScrollReveal } from '../common/ScrollReveal';
import { subscribeScroll } from '../../utils/scrollProgressStore';
import { prefersReducedMotion } from '../../utils/deviceTier';
import profileImg from '../../assets/wmremove-transformed.png';

export const About = () => {
  const { about, hero, contact } = PORTFOLIO_DATA;

  // Words that receive the signature italic serif accent in headline & description
  const headlineAccentWords = ['meaningful', 'thoughtful', 'clean'];
  const descAccentWords = ['full-stack', 'scalable', 'reliable', 'intuitive'];

  const descriptionRef = useRef(null);
  const wordSpanRefs = useRef([]);

  // Split paragraphs into individual word tokens for scroll scrubbing
  const paragraphWords = useMemo(() => {
    return (about.paragraphs || []).map((p) => p.split(/\s+/).filter(Boolean));
  }, [about.paragraphs]);

  const totalWords = useMemo(() => {
    return paragraphWords.reduce((acc, words) => acc + words.length, 0);
  }, [paragraphWords]);

  // Zero-rerender scroll-driven word opacity scrub via direct DOM ref mutations
  useEffect(() => {
    if (prefersReducedMotion()) {
      wordSpanRefs.current.forEach((el) => {
        if (el) el.style.opacity = '1';
      });
      return undefined;
    }

    const updateWords = () => {
      const container = descriptionRef.current;
      if (!container || totalWords === 0) return;

      const rect = container.getBoundingClientRect();
      const windowHeight = window.innerHeight || 800;
      const isShort = windowHeight < 700;

      const startFraction = isShort ? 0.95 : 0.84;
      const endFraction = isShort ? 0.12 : 0.22;

      const startY = windowHeight * startFraction;
      const endY = windowHeight * endFraction;
      const distance = Math.max(1, startY - endY + rect.height * (isShort ? 0.55 : 0.35));

      const current = startY - rect.top;
      const progress = Math.min(1, Math.max(0, current / distance));
      const windowRatio = Math.max(0.04, 2.4 / totalWords);

      for (let i = 0; i < totalWords; i++) {
        const el = wordSpanRefs.current[i];
        if (!el) continue;
        const start = (i / totalWords) * (1 - windowRatio);
        const end = start + windowRatio;
        let opacity = 0.22;
        if (progress >= end) opacity = 1;
        else if (progress > start) {
          const ratio = (progress - start) / (end - start);
          opacity = 0.22 + 0.78 * ratio;
        }
        el.style.opacity = opacity.toFixed(3);
      }
    };

    const unsub = subscribeScroll(updateWords);
    window.addEventListener('resize', updateWords, { passive: true });
    updateWords();

    return () => {
      unsub();
      window.removeEventListener('resize', updateWords);
    };
  }, [totalWords]);

  const renderStyledHeadline = (text) => {
    if (!text) return null;
    const words = text.split(' ');
    return words.map((word, idx) => {
      const clean = word.toLowerCase().replace(/[^a-z]/g, '');
      const isAccent = headlineAccentWords.includes(clean);
      return (
        <span
          key={idx}
          className={`mr-[0.28em] inline-block ${isAccent ? 'serif-accent font-normal text-[#9a4f25]' : ''
            }`}
        >
          {word}
        </span>
      );
    });
  };

  const stats = about.stats || [
    { value: '6+', label: 'Months experience', testId: 'stat-years-experience' },
    { value: '5+', label: 'Projects Built', testId: 'stat-projects-shipped' },
    { value: '100%', label: 'Code Quality', testId: 'stat-happy-clients' },
  ];

  const locationText = contact?.location
    ? contact.location.split('(')[0].trim()
    : 'Full-Stack Developer';

  return (
    <section
      id="about"
      data-testid="about"
      className="relative w-full px-4 py-20 sm:py-24 md:px-10 md:py-32 lg:px-16 transition-colors"
    >
      {/* Soft warm parchment veil over the open 3D sandstone gates & walking explorer */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(180deg, rgba(198,162,131,0.12) 0%, rgba(217,185,156,0.28) 35%, rgba(217,185,156,0.28) 70%, rgba(58,26,18,0.22) 100%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl grid items-start gap-10 sm:gap-14 md:grid-cols-[1.2fr_0.85fr] lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        {/* Left Column: High-contrast warm editorial container (zero backdrop-blur for 60-120fps WebGL scrolling) */}
        <div className="rounded-3xl border border-[#7c5c44]/20 bg-[#fbf5ee]/92 p-6 sm:p-10 shadow-xl">
          <ScrollReveal direction="up" distance="14px" duration={420}>
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9a4f25] font-semibold">
                (About me)
              </p>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6d4f3a]/70">
                {SCENE_HUD.keepScrollingCue}
              </span>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="up" distance="16px" duration={460} delay={40}>
            <h2
              className="mt-6 max-w-2xl font-display text-[1.5rem] font-semibold leading-[1.28] tracking-[-0.01em] text-[#1a130e] md:text-[2.25rem]"
              data-testid="about-text"
            >
              {renderStyledHeadline(about.headline)}
            </h2>
          </ScrollReveal>

          {/* Description Paragraphs with zero-rerender scroll-scrubbed word opacity */}
          <div
            ref={descriptionRef}
            data-testid="about-description"
            className="mt-7 space-y-5 max-w-2xl font-sora text-base sm:text-lg md:text-[1.15rem] leading-[1.68] text-[#1f1712]"
          >
            {paragraphWords.map((words, pIdx) => {
              let startIdx = 0;
              for (let i = 0; i < pIdx; i++) {
                startIdx += paragraphWords[i].length;
              }

              return (
                <p key={pIdx} className="leading-relaxed">
                  {words.map((word, wIdx) => {
                    const globalIdx = startIdx + wIdx;
                    const clean = word.toLowerCase().replace(/[^a-z]/g, '');
                    const isAccent = descAccentWords.includes(clean);

                    return (
                      <span
                        key={wIdx}
                        ref={(el) => {
                          wordSpanRefs.current[globalIdx] = el;
                        }}
                        className={`mr-[0.28em] inline-block ${isAccent ? 'serif-accent font-normal text-[#9a4f25]' : 'text-[#1f1712]'
                          }`}
                        style={{ opacity: 0.22 }}
                      >
                        {word}
                      </span>
                    );
                  })}
                </p>
              );
            })}
          </div>

          {/* Feature Badges */}
          <ScrollReveal direction="up" distance="28px" duration={750} delay={160}>
            <div className="mt-8 flex flex-wrap gap-2.5 pt-6 border-t border-[#7c5c44]/15">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#241a13] px-4 py-2 font-mono text-xs text-[#f6ede3] transition-transform hover:scale-105 shadow-sm">
                <FiCheckCircle className="text-amber-300 h-4 w-4" aria-hidden="true" />
                <span>Clean Code</span>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full bg-[#241a13] px-4 py-2 font-mono text-xs text-[#f6ede3] transition-transform hover:scale-105 shadow-sm">
                <FiTerminal className="text-amber-300 h-4 w-4" aria-hidden="true" />
                <span>Full-Stack Development</span>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full bg-[#241a13] px-4 py-2 font-mono text-xs text-[#f6ede3] transition-transform hover:scale-105 shadow-sm">
                <FiLayers className="text-amber-300 h-4 w-4" aria-hidden="true" />
                <span>Problem Solving</span>
              </div>
            </div>
          </ScrollReveal>

          {/* Stat counters */}
          <ScrollReveal direction="up" distance="28px" duration={750} delay={220}>
            <div className="mt-10 grid grid-cols-3 gap-5 border-t border-[#7c5c44]/15 pt-7">
              {stats.map((stat, idx) => (
                <div key={idx} data-testid={stat.testId || `stat-${idx}`}>
                  <span className="font-display text-3xl sm:text-4xl font-black tracking-[-0.02em] text-[#1a130e] md:text-5xl">
                    {stat.value}
                  </span>
                  <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#5e4534] md:text-[11px]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </div>

        {/* Right Column: Sticky container placed directly inside Grid so photo stays visible while reading */}
        <div className="md:sticky md:top-24 self-start">
          <ScrollReveal direction="up" distance="24px" duration={600} delay={100}>
            <div className="relative mx-auto w-[min(340px,88%)] md:w-full max-w-[360px] rounded-[36px] border border-[#7c5c44]/20 bg-[#fbf5ee]/92 p-4 shadow-xl [transform:translateZ(0)]">
              <div className="aspect-[3/4] overflow-hidden rounded-b-[28px] rounded-t-[999px] shadow-lg ring-1 ring-black/10 bg-[#f0e3d3] group">
                <div className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#f3e6d8] via-[#ead4be] to-[#d9baa0]/70 flex items-center justify-center">
                  <img
                    alt={`Portrait of ${hero?.name || 'Chintan Nakum'}`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                    src={profileImg}
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between px-1 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#5c4332]">
                <span className="font-semibold text-[#1a130e]">{hero?.name || 'Chintan Nakum'}</span>
                <span>{locationText}</span>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

export default About;
