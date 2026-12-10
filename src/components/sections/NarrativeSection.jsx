import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_CONFIG } from '../../config/siteConfig';
import { SwarmNarrativeCanvas } from '../scene/SwarmNarrativeCanvas';

gsap.registerPlugin(ScrollTrigger);

/**
 * Full-screen pinned particle narrative (`#wormhole-section`).
 * Binds narrative text transitions and particle morph progress deterministically
 * to scroll progress for consistent forward and reverse scrolling.
 */
export function NarrativeSection({ reducedMotion }) {
  const sectionRef = useRef(null);
  const progressRef = useRef(0);
  const { phrases, scrollDistanceFactor } = SITE_CONFIG.narrative;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) {
      progressRef.current = 0;
      return undefined;
    }

    const ctx = gsap.context(() => {
      const endDistance = `+=${scrollDistanceFactor * 100}%`;

      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: endDistance,
        scrub: true,
        pin: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          progressRef.current = self.progress;
        },
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: endDistance,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      tl.fromTo(
        '.title-1',
        { opacity: 1, scale: 1, filter: 'blur(0px)' },
        { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 2 }
      )
        .to('.title-1', { opacity: 0, scale: 1.35, filter: 'blur(10px)', duration: 2 })
        .fromTo(
          '.title-2',
          { opacity: 0, scale: 0.85, filter: 'blur(10px)' },
          { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 2 },
          '<1'
        )
        .to('.title-2', { opacity: 1, duration: 1.5 })
        .to('.title-2', { opacity: 0, scale: 1.35, filter: 'blur(10px)', duration: 2 })
        .fromTo(
          '.title-3',
          { opacity: 0, scale: 0.85, filter: 'blur(10px)' },
          { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 2 },
          '<1'
        )
        .to('.title-3', { opacity: 1, duration: 2.5 })
        .to('.title-3', { opacity: 0, scale: 1.35, filter: 'blur(10px)', duration: 1.5 });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion, scrollDistanceFactor]);

  return (
    <section
      id="wormhole-section"
      ref={sectionRef}
      className={`wormhole-section${reducedMotion ? ' wormhole-section--reduced' : ''}`}
      aria-label="Particle narrative sequence"
    >
      <SwarmNarrativeCanvas
        containerRef={sectionRef}
        progressRef={progressRef}
        reducedMotion={reducedMotion}
      />

      <div className="swarm-title-container">
        {phrases.map((phrase, idx) => (
          <h2 key={phrase.id} className={`swarm-title title-${idx + 1}`}>
            {phrase.lines[0]}
            <br className="mobile-only" /> {phrase.lines[1]}
          </h2>
        ))}
      </div>
    </section>
  );
}
