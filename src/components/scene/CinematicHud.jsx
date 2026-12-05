import { useEffect, useRef, useState } from 'react';
import { useLenis } from 'lenis/react';
import { FiMoreHorizontal, FiPause, FiPlay, FiX } from 'react-icons/fi';
import { SCENE_CHAPTERS, SCENE_HUD } from '../../data/sceneConfig';
import {
  getScrollState,
  setMotionPaused,
  subscribeDiscreteState,
  subscribeScroll,
} from '../../utils/scrollProgressStore';

/**
 * Minimal fixed cinematic HUD matching the reference viewport telemetry:
 * - Bottom-left chapter badge + Scroll-to-Unfold cue + accessible Pause/Resume 3D toggle
 * - Bottom-right circular scroll-progress ring & quick-chapter dial popover
 */
export function CinematicHud() {
  const lenis = useLenis();
  const [discrete, setDiscrete] = useState({
    activeChapterId: SCENE_CHAPTERS[0].id,
    activeChapterIndex: 0,
    navbarTheme: SCENE_CHAPTERS[0].navbarTheme,
    isMotionPaused: false,
  });
  const [dialOpen, setDialOpen] = useState(false);

  const ringCircleRef = useRef(null);
  const percentRef = useRef(null);
  const scrollCueRef = useRef(null);
  const dialWrapRef = useRef(null);

  useEffect(() => {
    const unsubDiscrete = subscribeDiscreteState((next) => {
      setDiscrete((prev) => {
        if (
          prev.activeChapterId === next.activeChapterId &&
          prev.activeChapterIndex === next.activeChapterIndex &&
          prev.navbarTheme === next.navbarTheme &&
          prev.isMotionPaused === next.isMotionPaused
        ) {
          return prev;
        }
        return {
          activeChapterId: next.activeChapterId,
          activeChapterIndex: next.activeChapterIndex,
          navbarTheme: next.navbarTheme,
          isMotionPaused: next.isMotionPaused,
        };
      });
    });

    const unsubScroll = subscribeScroll((s) => {
      if (ringCircleRef.current) {
        const offset = Math.max(0, Math.min(1, 1 - s.progress));
        ringCircleRef.current.style.strokeDashoffset = offset.toFixed(4);
      }
      if (percentRef.current) {
        percentRef.current.textContent = `${Math.round(s.progress * 100)}%`;
      }
      if (scrollCueRef.current) {
        const cueOpacity = Math.max(0, 1 - s.progress * 14);
        scrollCueRef.current.style.opacity = cueOpacity.toFixed(2);
      }
    });

    return () => {
      unsubDiscrete();
      unsubScroll();
    };
  }, []);

  // Close chapter popover on outside click or Escape & sync live percentage when opened
  useEffect(() => {
    if (!dialOpen) return undefined;

    if (percentRef.current) {
      percentRef.current.textContent = `${Math.round(getScrollState().progress * 100)}%`;
    }

    const handleKey = (e) => {
      if (e.key === 'Escape') setDialOpen(false);
    };
    const handlePointer = (e) => {
      if (dialWrapRef.current && !dialWrapRef.current.contains(e.target)) {
        setDialOpen(false);
      }
    };

    window.addEventListener('keydown', handleKey);
    document.addEventListener('pointerdown', handlePointer);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('pointerdown', handlePointer);
    };
  }, [dialOpen]);

  const jumpToChapter = (chapter) => {
    setDialOpen(false);
    if (chapter.sectionId === 'top') {
      if (lenis) lenis.scrollTo(0, { duration: 1.1 });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(chapter.sectionId);
    if (!target) return;
    const navOffset = window.innerWidth < 768 ? 80 : 90;
    if (lenis) {
      lenis.scrollTo(target, { offset: -navOffset, duration: 1.1 });
    } else {
      const top = target.getBoundingClientRect().top + window.scrollY - navOffset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  const activeChapter = SCENE_CHAPTERS[discrete.activeChapterIndex] || SCENE_CHAPTERS[0];
  const isWarmTheme = discrete.navbarTheme === 'light';

  const pillSurface = isWarmTheme
    ? 'border-[#3b291d]/20 bg-[#f7ede2]/80 text-[#231912]'
    : 'border-white/15 bg-[#041419]/75 text-white/85';

  return (
    <aside
      aria-label="Scene navigation and controls"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex items-end justify-between gap-3 px-4 pb-3.5 sm:px-6 sm:pb-5"
    >
      {/* Bottom-left: Scroll unfold cue, live chapter code, and Pause 3D toggle */}
      <div className="flex flex-col items-start gap-2">
        <span
          ref={scrollCueRef}
          className={`hidden sm:inline-block font-mono text-[10px] tracking-[0.22em] uppercase transition-opacity duration-200 ${isWarmTheme ? 'text-[#3b291d]/75' : 'text-white/65'
            }`}
        >
          {SCENE_HUD.heroScrollCue}
        </span>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <span
            className={`inline-flex items-center gap-1.5 sm:gap-2 rounded-full border px-2.5 py-1 sm:px-3 sm:py-1.5 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.16em] md:backdrop-blur-md transition-colors duration-300 ${pillSurface}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" aria-hidden="true" />
            <span>
              [{activeChapter.code}] {activeChapter.label}
            </span>
          </span>

          <button
            type="button"
            onClick={() => setMotionPaused(!discrete.isMotionPaused)}
            aria-pressed={discrete.isMotionPaused}
            aria-label={
              discrete.isMotionPaused
                ? SCENE_HUD.motionToggle.resumeLabel
                : SCENE_HUD.motionToggle.pauseLabel
            }
            title={
              discrete.isMotionPaused
                ? SCENE_HUD.motionToggle.resumeLabel
                : SCENE_HUD.motionToggle.pauseLabel
            }
            className={`pointer-events-auto inline-flex min-h-[34px] min-w-[34px] sm:min-h-[36px] sm:min-w-[36px] items-center justify-center gap-1.5 rounded-full border px-2.5 sm:px-3 py-1 sm:py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] md:backdrop-blur-md transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${pillSurface} hover:border-cyan-400/60`}
          >
            {discrete.isMotionPaused ? (
              <>
                <FiPlay className="h-3 w-3" aria-hidden="true" />
                <span className="hidden md:inline">{SCENE_HUD.motionToggle.pausedBadge}</span>
              </>
            ) : (
              <>
                <FiPause className="h-3 w-3" aria-hidden="true" />
                <span className="hidden md:inline">{SCENE_HUD.motionToggle.activeBadge}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Bottom-right: Attribution micro-caption + Circular Scroll Progress & Quick Chapter Ring */}
      <div className="flex items-end gap-4">
        <p
          className={`hidden xl:block max-w-[360px] text-right font-mono text-[9px] leading-relaxed tracking-[0.16em] uppercase transition-colors duration-300 ${isWarmTheme ? 'text-[#3b291d]/65' : 'text-white/45'
            }`}
        >
          {SCENE_HUD.attribution}
        </p>

        <div ref={dialWrapRef} className="relative pointer-events-auto">
          {dialOpen && (
            <nav
              aria-label={SCENE_HUD.a11y.chapterNavLabel}
              className="absolute bottom-14 right-0 w-56 rounded-2xl border border-white/15 bg-[#06181f]/95 p-2 text-white shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-center justify-between px-2.5 py-1.5 border-b border-white/10 mb-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-300">
                  Chapters
                </span>
                <span ref={percentRef} className="font-mono text-[10px] text-white/60">
                  0%
                </span>
              </div>
              <ul className="space-y-0.5">
                {SCENE_CHAPTERS.map((ch, idx) => {
                  const isCurrent = idx === discrete.activeChapterIndex;
                  return (
                    <li key={ch.id}>
                      <button
                        type="button"
                        onClick={() => jumpToChapter(ch)}
                        className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left font-mono text-[11px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${isCurrent
                          ? 'bg-cyan-400/20 text-cyan-200 font-semibold'
                          : 'text-white/75 hover:bg-white/10 hover:text-white'
                          }`}
                      >
                        <span>
                          {ch.code} · {ch.navLabel}
                        </span>
                        <span className="text-[9px] uppercase tracking-wider opacity-60">
                          {ch.label}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}

          <button
            type="button"
            onClick={() => setDialOpen((o) => !o)}
            aria-expanded={dialOpen}
            aria-label={SCENE_HUD.a11y.progressRingLabel}
            className={`group relative flex size-11 sm:size-12 items-center justify-center rounded-full border md:backdrop-blur-md transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${pillSurface}`}
          >
            <svg
              viewBox="0 0 48 48"
              className="pointer-events-none absolute inset-0 size-full -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="24"
                cy="24"
                r="21"
                fill="none"
                stroke={isWarmTheme ? 'rgba(59,41,29,0.16)' : 'rgba(255,255,255,0.16)'}
                strokeWidth="2"
              />
              <circle
                ref={ringCircleRef}
                cx="24"
                cy="24"
                r="21"
                fill="none"
                stroke={isWarmTheme ? '#9a4f25' : '#38bdf8'}
                strokeWidth="2"
                strokeLinecap="round"
                pathLength="1"
                strokeDasharray="1, 1"
                strokeDashoffset="1"
              />
            </svg>
            {dialOpen ? (
              <FiX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <FiMoreHorizontal className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}

export default CinematicHud;
