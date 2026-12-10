import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import projectsData from '../../config/projects.json';
import { BizconnectPreview, TaskfyerPreview, PremierPreview } from './ProjectPreviews';

gsap.registerPlugin(ScrollTrigger);

function ArrowUpRightIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="7" y1="17" x2="17" y2="7" />
      <polyline points="7 7 17 7 17 17" />
    </svg>
  );
}

/**
 * Selected project cases rendered in verified portfolioData order (`projects.json`),
 * with smooth GSAP ScrollTrigger reveal animations (supporting forward and reverse scroll).
 */
export function WorkSection({ reducedMotion }) {
  const sectionRef = useRef(null);
  const { eyebrow, headingPrefix, headingAccent, subtext, items } = projectsData;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return undefined;

    const isDesktop = window.innerWidth >= 900;

    const ctx = gsap.context(() => {
      const header = el.querySelector('.works-header');
      if (header) {
        gsap.from(header, {
          y: 28,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: header,
            start: 'top 86%',
            toggleActions: 'play none none reverse',
            invalidateOnRefresh: true,
          },
        });
      }

      const cards = gsap.utils.toArray('.work-item', el);
      cards.forEach((card, idx) => {
        const indexCol = card.querySelector('.work-index');
        const mediaWrap = card.querySelector('.work-media-wrap');
        const infoCol = card.querySelector('.work-info');
        const slideOffset = isDesktop ? (idx % 2 === 0 ? -44 : 44) : 0;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: 'top 84%',
            toggleActions: 'play none none reverse',
            invalidateOnRefresh: true,
          },
        });

        if (indexCol) {
          tl.from(indexCol, { y: 18, opacity: 0, duration: 0.6, ease: 'power3.out' }, 0);
        }
        if (mediaWrap) {
          tl.from(
            mediaWrap,
            {
              x: slideOffset,
              y: isDesktop ? 16 : 24,
              scale: 0.96,
              opacity: 0,
              duration: 0.85,
              ease: 'power3.out',
            },
            0.04
          );
        }
        if (infoCol) {
          tl.from(
            infoCol,
            {
              y: 26,
              opacity: 0,
              duration: 0.8,
              ease: 'power3.out',
            },
            0.12
          );
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="works-section"
      id="work"
      aria-labelledby="works-heading"
    >
      <div className="works-header">
        <div className="works-label">
          <span className="works-label-line" aria-hidden="true" />
          <span>{eyebrow}</span>
          <span className="works-label-line" aria-hidden="true" />
        </div>
        <h2 id="works-heading" className="works-heading">
          {headingPrefix}
          <br />
          <em>{headingAccent}</em>
        </h2>
        <p className="works-subtext">{subtext}</p>
      </div>

      {items.map((item) => (
        <div key={item.id}>
          <article className={`work-item${item.reverse ? ' work-item--reverse' : ''}`} id={item.id}>
            <div className="work-index">
              <span className="work-num">{item.index}</span>
              <div className="work-index-line" aria-hidden="true" />
            </div>

            <div className="work-media-wrap">
              <div className="work-media">
                {item.mediaType === 'bizconnect-preview' && <BizconnectPreview />}
                {item.mediaType === 'taskfyer-preview' && <TaskfyerPreview />}
                {item.mediaType === 'premier-preview' && (
                  <PremierPreview reducedMotion={reducedMotion} />
                )}
              </div>
            </div>

            <div className="work-info">
              <div className="work-tags">
                {item.tags.map((tag) => (
                  <span key={tag} className="work-tag">
                    {tag}
                  </span>
                ))}
              </div>

              <h3 className="work-title">
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  {item.title}
                </a>
              </h3>

              <p className="work-desc">{item.description}</p>

              <div className="work-bottom">
                <span className="work-year">
                  {item.category} · {item.year}
                </span>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="work-link"
                >
                  {item.ctaLabel.toLowerCase().includes('live') && (
                    <span className="live-indicator-dot" aria-hidden="true" />
                  )}
                  <span>{item.ctaLabel}</span>
                  <ArrowUpRightIcon />
                </a>
              </div>
            </div>
          </article>

          <div className="works-divider" aria-hidden="true" />
        </div>
      ))}
    </section>
  );
}
