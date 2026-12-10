import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Box, X } from 'lucide-react';
import { FiArrowUpRight } from 'react-icons/fi';
import { PORTFOLIO_DATA } from '../../data/portfolioData';
import { SCENE_HUD } from '../../data/sceneConfig';
import { useIsMobile } from '../../hooks/useIsMobile';
import { setActiveProjectIndex } from '../../utils/scrollProgressStore';
import { ScrollReveal } from '../common/ScrollReveal';
import DiagonalCarousel from '../ui/diagonal-carousel';
import TextAnimation from '../ui/TextAnimation';

const AUTO_ADVANCE_MS = 6500;

// Translucent dark-glass themes calibrated for deep teal 3D industrial backdrop
const CARD_THEMES = [
  {
    id: 'project-1',
    cardBg: 'bg-gradient-to-br from-[#071f2e]/85 via-[#061822]/90 to-[#0c2d42]/85',
    borderColor: 'border-cyan-400/25 hover:border-cyan-300/60',
    topGlow: 'from-cyan-400/20 via-blue-500/10 to-transparent',
    bottomGlow: 'from-blue-500/15 via-cyan-400/8 to-transparent',
    shadowHover: 'hover:shadow-[0_20px_45px_-12px_rgba(56,189,248,0.28)]',
    categoryBadge: 'bg-cyan-400/15 text-cyan-200 border-cyan-300/30',
    categoryDot: 'bg-cyan-300',
    numberColor: 'text-cyan-300/90',
    titleHover: 'md:group-hover:text-cyan-200',
    titleMobile: 'text-white',
    highlightColor: 'text-cyan-300 font-semibold',
    dividerColor: 'border-white/10',
    tag: 'bg-white/10 text-cyan-100 border-white/15 hover:bg-cyan-400 hover:text-slate-950 hover:border-cyan-300',
    button:
      'bg-cyan-400 text-slate-950 md:bg-white/10 md:text-cyan-200 md:border md:border-cyan-300/30 md:group-hover:bg-cyan-400 md:group-hover:text-slate-950 md:group-hover:border-cyan-300',
    ctaButton:
      'bg-cyan-400 text-slate-950 hover:bg-white shadow-cyan-500/20',
    pillActive: 'bg-cyan-400 text-slate-950 border-cyan-300 shadow-xs',
    progressBar: 'bg-cyan-300',
  },
  {
    id: 'project-2',
    cardBg: 'bg-gradient-to-br from-[#161530]/85 via-[#0b1522]/90 to-[#231942]/85',
    borderColor: 'border-violet-400/25 hover:border-violet-300/60',
    topGlow: 'from-violet-500/22 via-fuchsia-500/10 to-transparent',
    bottomGlow: 'from-fuchsia-500/15 via-violet-400/8 to-transparent',
    shadowHover: 'hover:shadow-[0_20px_45px_-12px_rgba(167,139,250,0.28)]',
    categoryBadge: 'bg-violet-400/15 text-violet-200 border-violet-300/30',
    categoryDot: 'bg-violet-300',
    numberColor: 'text-violet-300/90',
    titleHover: 'md:group-hover:text-violet-200',
    titleMobile: 'text-white',
    highlightColor: 'text-violet-300 font-semibold',
    dividerColor: 'border-white/10',
    tag: 'bg-white/10 text-violet-100 border-white/15 hover:bg-violet-400 hover:text-slate-950 hover:border-violet-300',
    button:
      'bg-violet-400 text-slate-950 md:bg-white/10 md:text-violet-200 md:border md:border-violet-300/30 md:group-hover:bg-violet-400 md:group-hover:text-slate-950 md:group-hover:border-violet-300',
    ctaButton:
      'bg-violet-400 text-slate-950 hover:bg-white shadow-violet-500/20',
    pillActive: 'bg-violet-400 text-slate-950 border-violet-300 shadow-xs',
    progressBar: 'bg-violet-300',
  },
  {
    id: 'project-3',
    cardBg: 'bg-gradient-to-br from-[#072622]/85 via-[#051819]/90 to-[#0c352e]/85',
    borderColor: 'border-emerald-400/25 hover:border-emerald-300/60',
    topGlow: 'from-emerald-500/22 via-teal-500/10 to-transparent',
    bottomGlow: 'from-teal-500/15 via-emerald-400/8 to-transparent',
    shadowHover: 'hover:shadow-[0_20px_45px_-12px_rgba(52,211,153,0.28)]',
    categoryBadge: 'bg-emerald-400/15 text-emerald-200 border-emerald-300/30',
    categoryDot: 'bg-emerald-300',
    numberColor: 'text-emerald-300/90',
    titleHover: 'md:group-hover:text-emerald-200',
    titleMobile: 'text-white',
    highlightColor: 'text-emerald-300 font-semibold',
    dividerColor: 'border-white/10',
    tag: 'bg-white/10 text-emerald-100 border-white/15 hover:bg-emerald-400 hover:text-slate-950 hover:border-emerald-300',
    button:
      'bg-emerald-400 text-slate-950 md:bg-white/10 md:text-emerald-200 md:border md:border-emerald-300/30 md:group-hover:bg-emerald-400 md:group-hover:text-slate-950 md:group-hover:border-emerald-300',
    ctaButton:
      'bg-emerald-400 text-slate-950 hover:bg-white shadow-emerald-500/20',
    pillActive: 'bg-emerald-400 text-slate-950 border-emerald-300 shadow-xs',
    progressBar: 'bg-emerald-300',
  },
  {
    id: 'project-4',
    cardBg: 'bg-gradient-to-br from-[#291a0e]/85 via-[#18100a]/90 to-[#382311]/85',
    borderColor: 'border-amber-400/25 hover:border-amber-300/60',
    topGlow: 'from-amber-500/22 via-orange-500/10 to-transparent',
    bottomGlow: 'from-orange-500/15 via-amber-400/8 to-transparent',
    shadowHover: 'hover:shadow-[0_20px_45px_-12px_rgba(251,191,36,0.28)]',
    categoryBadge: 'bg-amber-400/15 text-amber-200 border-amber-300/30',
    categoryDot: 'bg-amber-300',
    numberColor: 'text-amber-300/90',
    titleHover: 'md:group-hover:text-amber-200',
    titleMobile: 'text-white',
    highlightColor: 'text-amber-300 font-semibold',
    dividerColor: 'border-white/10',
    tag: 'bg-white/10 text-amber-100 border-white/15 hover:bg-amber-400 hover:text-slate-950 hover:border-amber-300',
    button:
      'bg-amber-400 text-slate-950 md:bg-white/10 md:text-amber-200 md:border md:border-amber-300/30 md:group-hover:bg-amber-400 md:group-hover:text-slate-950 md:group-hover:border-amber-300',
    ctaButton:
      'bg-amber-400 text-slate-950 hover:bg-white shadow-amber-500/20',
    pillActive: 'bg-amber-400 text-slate-950 border-amber-300 shadow-xs',
    progressBar: 'bg-amber-300',
  },
];

const CardBackdrop = memo(function CardBackdrop({
  theme,
  compact = false,
  topGlowOpacity = 'opacity-80',
  bottomGlowOpacity = 'opacity-70',
}) {
  return (
    <>
      <div
        className={`pointer-events-none absolute rounded-full bg-radial ${theme.topGlow} to-70% transition-opacity duration-500 ${compact
          ? `-top-20 -right-20 h-48 w-48 ${topGlowOpacity}`
          : `-top-28 -right-28 h-72 w-72 ${topGlowOpacity}`
          }`}
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none absolute rounded-full bg-radial ${theme.bottomGlow} to-70% transition-opacity duration-500 ${compact
          ? `-bottom-16 -left-16 h-40 w-40 ${bottomGlowOpacity}`
          : `-bottom-24 -left-24 h-64 w-64 ${bottomGlowOpacity}`
          }`}
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none absolute inset-0 bg-[radial-gradient(#fff_1px,transparent_1px)] ${compact
          ? 'opacity-[0.045] [background-size:14px_14px]'
          : 'opacity-[0.04] [background-size:16px_16px]'
          }`}
        aria-hidden="true"
      />
    </>
  );
});

const renderHighlightedDescription = (
  text,
  highlights = [],
  highlightColor = 'text-cyan-300'
) => {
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
        <span key={index} className={`italic ${highlightColor} transition-colors`}>
          {part}
        </span>
      );
    }
    return part;
  });
};

const getProjectTheme = (project, index) =>
  project?.theme || CARD_THEMES[index % CARD_THEMES.length];

const ProjectDetailBody = memo(function ProjectDetailBody({
  project,
  theme,
  index,
  total,
  compact = false,
  isActive = true,
  animateDot = true,
  footerEnd = null,
}) {
  const isRepoLink = project.link?.includes('github.com');

  const highlightedDescription = useMemo(
    () =>
      renderHighlightedDescription(
        project.description,
        project.highlights,
        theme.highlightColor
      ),
    [project.description, project.highlights, theme.highlightColor]
  );

  return (
    <>
      <div className="relative z-10">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-1 font-mono font-semibold uppercase tracking-[0.15em] border ${theme.categoryBadge} shadow-xs ${compact ? 'text-[10px]' : 'text-[10.5px]'
                }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${theme.categoryDot} mr-1.5 ${animateDot ? 'animate-pulse' : ''
                  }`}
              />
              {project.category}
            </span>
            <span
              className={`font-mono text-[11px] font-bold tracking-wider ${theme.numberColor}`}
            >
              0{index + 1} / 0{total}
            </span>
          </div>

          <a
            href={project.link}
            target="_blank"
            rel="noreferrer"
            tabIndex={isActive ? undefined : -1}
            aria-label={`View code and live project for ${project.title}`}
            className={`flex h-9 w-9 min-h-[36px] min-w-[36px] items-center justify-center rounded-full transition-all duration-300 active:scale-95 group/link ${theme.button}`}
          >
            <FiArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
          </a>
        </div>

        <h3
          className={`font-sora font-bold leading-snug tracking-tight text-white ${theme.titleHover} transition-colors ${compact ? 'mt-4 text-xl sm:text-2xl' : 'mt-6 text-[26px]'
            }`}
        >
          {project.title}
        </h3>

        <p
          className={`font-sora font-normal leading-relaxed text-slate-200/85 ${compact ? 'mt-2.5 text-sm sm:text-[15px]' : 'mt-4 text-[15px]'
            }`}
        >
          {highlightedDescription}
        </p>

        <div className={compact ? 'mt-5' : 'mt-6'}>
          {!compact && (
            <p className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white/55">
              Stack & Capabilities
            </p>
          )}
          <div className={`flex flex-wrap ${compact ? 'gap-1.5' : 'gap-2'}`}>
            {project.tags.map((tag) => (
              <span
                key={tag}
                className={`rounded-lg border px-2.5 py-1 font-mono font-medium tracking-wide shadow-xs transition-colors duration-200 ${theme.tag} ${compact ? 'text-[10px]' : 'text-[10.5px]'
                  }`}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div
        className={`relative z-10 flex flex-wrap items-center justify-between gap-3 border-t ${theme.dividerColor} ${compact ? 'mt-6 pt-4' : 'mt-8 pt-5'
          }`}
      >
        <a
          href={project.link}
          target="_blank"
          rel="noreferrer"
          tabIndex={isActive ? undefined : -1}
          className={`inline-flex items-center gap-2 rounded-full font-mono font-semibold uppercase tracking-[0.14em] shadow-sm transition-all duration-200 active:scale-95 ${theme.ctaButton} ${compact ? 'px-4 py-2 text-[10.5px]' : 'px-5 py-2.5 text-[11px]'
            }`}
        >
          <span>{isRepoLink ? 'View Repository' : 'Visit Live Project'}</span>
          <FiArrowUpRight className="h-3.5 w-3.5" />
        </a>

        {footerEnd}
      </div>
    </>
  );
});

const AutoAdvanceBar = memo(function AutoAdvanceBar({
  activeKey,
  isRunning,
  theme,
  show,
}) {
  if (!show) return null;

  return (
    <div
      className="pointer-events-none absolute top-0 left-0 right-0 z-20 h-[3px] bg-white/[0.06]"
      aria-hidden="true"
    >
      {isRunning ? (
        <div
          key={activeKey}
          className={`h-full origin-left ${theme.progressBar} animate-work-progress will-change-transform`}
          style={{ animationDuration: `${AUTO_ADVANCE_MS}ms` }}
        />
      ) : (
        <div className={`h-full origin-left scale-x-0 ${theme.progressBar}`} />
      )}
    </div>
  );
});

const WorkHeading = memo(function WorkHeading() {
  return (
    <div className="flex flex-col items-start gap-2">
      <span className="font-mono text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">
        <TextAnimation delay={0} divideBy="word">
          Selected Projects
        </TextAnimation>
      </span>
      <h2 className="font-cabinet text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
        <TextAnimation delay={0.1} divideBy="word">
          Featured Work & Architecture
        </TextAnimation>
      </h2>
    </div>
  );
});

export const Work = () => {
  const { projects = [] } = PORTFOLIO_DATA;
  const [{ index: activeIndex }, setSlideState] = useState({ index: 0 });
  const [isAutoPaused, setIsAutoPaused] = useState(false);
  const [isCubeModalOpen, setIsCubeModalOpen] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : !document.hidden
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
      : false
  );

  const sectionRef = useRef(null);
  const touchStartRef = useRef(null);
  const isTouchingRef = useRef(false);
  const pendingAdvanceRef = useRef(false);

  const isCompactView = useIsMobile(1024);
  const isDesktop = !isCompactView;

  const safeIndex = projects.length
    ? Math.min(Math.max(activeIndex, 0), projects.length - 1)
    : 0;

  // Sync active project selection with the 3D background Work Cube
  useEffect(() => {
    setActiveProjectIndex(safeIndex);
  }, [safeIndex]);

  const goToSlide = useCallback(
    (nextIndex) => {
      setSlideState((prev) => {
        const total = projects.length;
        if (!total) return prev;
        const resolved = ((nextIndex % total) + total) % total;
        if (resolved === prev.index) return prev;
        return { index: resolved };
      });
    },
    [projects.length]
  );

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05, rootMargin: '40px 0px' }
    );
    observer.observe(node);

    const handleVisibility = () => setIsTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const handleMotionChange = (e) => setPrefersReducedMotion(e.matches);
    motionQuery?.addEventListener?.('change', handleMotionChange);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      motionQuery?.removeEventListener?.('change', handleMotionChange);
    };
  }, []);

  // Close project preview modal with Escape & lock background scroll
  useEffect(() => {
    if (!isCubeModalOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.__lenis?.stop?.();
    const onKey = (e) => {
      if (e.key === 'Escape') setIsCubeModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.__lenis?.start?.();
      window.removeEventListener('keydown', onKey);
    };
  }, [isCubeModalOpen]);

  const shouldAutoAdvance =
    isInView &&
    isTabVisible &&
    !isAutoPaused &&
    !isCubeModalOpen &&
    !prefersReducedMotion &&
    projects.length > 1;

  useEffect(() => {
    if (!shouldAutoAdvance) return undefined;

    const timer = window.setTimeout(() => {
      if (isTouchingRef.current) {
        pendingAdvanceRef.current = true;
        return;
      }
      setSlideState((prev) => ({
        index: (prev.index + 1) % projects.length,
      }));
    }, AUTO_ADVANCE_MS);

    return () => window.clearTimeout(timer);
  }, [shouldAutoAdvance, projects.length, safeIndex]);

  const carouselItems = useMemo(
    () =>
      projects.map((project, idx) => ({
        id: project.id,
        title: project.title,
        label: `0${idx + 1} · ${project.category}`,
        project,
        theme: getProjectTheme(project, idx),
      })),
    [projects]
  );

  if (!projects.length) return null;

  const activeProject = projects[safeIndex];
  const activeTheme = getProjectTheme(activeProject, safeIndex);

  const handleMobileTouchStart = (event) => {
    isTouchingRef.current = true;
    const touch = event.touches?.[0];
    if (touch) touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleMobileTouchEnd = (event) => {
    isTouchingRef.current = false;
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = event.changedTouches?.[0];

    let didSwipe = false;
    if (start && touch) {
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        didSwipe = true;
        goToSlide(dx < 0 ? safeIndex + 1 : safeIndex - 1);
      }
    }

    if (!didSwipe && pendingAdvanceRef.current && shouldAutoAdvance) {
      pendingAdvanceRef.current = false;
      goToSlide(safeIndex + 1);
    } else {
      pendingAdvanceRef.current = false;
    }
  };

  const handleMobileTouchCancel = () => {
    isTouchingRef.current = false;
    touchStartRef.current = null;
    pendingAdvanceRef.current = false;
  };

  return (
    <section
      ref={sectionRef}
      id="work"
      className="relative isolate overflow-x-clip py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto [contain:layout_paint]"
    >
      {/* Section Header + Interactive Work Cube Open Trigger */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-12">
        <WorkHeading />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIsCubeModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-cyan-300/35 bg-[#061c24]/75 px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-200 backdrop-blur-md transition-all hover:border-cyan-200 hover:bg-cyan-400 hover:text-slate-950 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <Box className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{SCENE_HUD.workOpenCue}</span>
          </button>

          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/60">
            {isDesktop ? 'Click or use arrows' : 'Swipe or tap'} ·{' '}
            {String(safeIndex + 1).padStart(2, '0')} /{' '}
            {String(projects.length).padStart(2, '0')}
          </p>
        </div>
      </div>

      {isDesktop ? (
        <div
          className="grid grid-cols-12 gap-8 items-stretch"
          onMouseEnter={() => setIsAutoPaused(true)}
          onMouseLeave={() => setIsAutoPaused(false)}
          onFocusCapture={() => setIsAutoPaused(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setIsAutoPaused(false);
          }}
        >
          {/* Left: Translucent Diagonal Stage revealing 3D Truss Towers & Cube behind */}
          <ScrollReveal direction="up" distance="28px" duration={550} className="col-span-7">
            <div className="relative h-[520px] w-full overflow-hidden rounded-3xl border border-cyan-300/20 bg-[#051820]/80 shadow-2xl">
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.06] bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:18px_18px]"
                aria-hidden="true"
              />

              <DiagonalCarousel
                items={carouselItems}
                activeIndex={safeIndex}
                onActiveIndexChange={(idx) => {
                  if (idx === safeIndex) setIsCubeModalOpen(true);
                  else goToSlide(idx);
                }}
                loop
                slideSize={250}
                rotationStep={28}
                verticalStep={108}
                inactiveScale={0.62}
                aria-label="Featured projects carousel"
                className="h-full bg-transparent text-white"
                labelClassName="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-cyan-200/80"
                controlsClassName="border-white/15 bg-[#071f28]/85 text-white shadow-md"
                renderSlide={(item, idx, { isActive }) => {
                  const { project, theme } = item;
                  const previewTags = project.tags.slice(0, 3);
                  const remainingTags = Math.max(0, project.tags.length - previewTags.length);

                  return (
                    <div
                      className={`group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border p-5 text-left transition-all duration-300 ${theme.borderColor} ${theme.cardBg} ${isActive
                        ? `shadow-xl ${theme.shadowHover} ring-1 ring-white/15`
                        : 'shadow-md opacity-85 hover:opacity-100'
                        }`}
                    >
                      <CardBackdrop
                        theme={theme}
                        compact
                        topGlowOpacity={isActive ? 'opacity-90' : 'opacity-50'}
                        bottomGlowOpacity={isActive ? 'opacity-80' : 'opacity-40'}
                      />

                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider ${theme.categoryBadge}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${theme.categoryDot}`} />
                          0{idx + 1}
                        </span>

                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-300 ${isActive
                            ? 'border-white/25 bg-white text-slate-950 shadow-xs'
                            : 'border-white/10 bg-white/10 text-white/60'
                            }`}
                          aria-hidden="true"
                        >
                          <FiArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </div>

                      <div className="relative z-10 my-auto py-2">
                        <p
                          className={`mb-1.5 truncate font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] ${theme.numberColor}`}
                        >
                          {project.category}
                        </p>
                        <h3 className="font-sora text-[17px] font-bold leading-snug tracking-tight text-white line-clamp-3">
                          {project.title}
                        </h3>
                      </div>

                      <div
                        className={`relative z-10 flex flex-wrap items-center gap-1 pt-2.5 border-t ${theme.dividerColor}`}
                      >
                        {previewTags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 font-mono text-[9px] font-medium text-white/85"
                          >
                            {tag}
                          </span>
                        ))}
                        {remainingTags > 0 && (
                          <span className="px-1 py-0.5 font-mono text-[9px] font-semibold text-white/60">
                            +{remainingTags}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                }}
              />
            </div>
          </ScrollReveal>

          {/* Right: Synced Active Project Detail Card */}
          <ScrollReveal direction="up" distance="32px" duration={750} delay={120} className="col-span-5">
            <AnimatePresence mode="wait">
              <motion.article
                key={activeProject.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className={`group relative flex h-full min-h-[520px] flex-col justify-between rounded-3xl border ${activeTheme.borderColor} ${activeTheme.cardBg} p-8 shadow-2xl transition-shadow duration-300 ${activeTheme.shadowHover} overflow-hidden`}
              >
                <CardBackdrop theme={activeTheme} />

                <AutoAdvanceBar
                  activeKey={safeIndex}
                  isRunning={shouldAutoAdvance}
                  theme={activeTheme}
                  show={projects.length > 1}
                />

                <ProjectDetailBody
                  project={activeProject}
                  theme={activeTheme}
                  index={safeIndex}
                  total={projects.length}
                  animateDot={isInView}
                  footerEnd={
                    <div
                      className="flex items-center gap-1.5"
                      role="tablist"
                      aria-label="Switch featured project"
                    >
                      {projects.map((project, idx) => {
                        const isSelected = idx === safeIndex;
                        return (
                          <button
                            key={project.id}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            aria-label={`Select project ${idx + 1}: ${project.title}`}
                            onClick={() => goToSlide(idx)}
                            className={`cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold transition-all duration-200 ${isSelected
                              ? activeTheme.pillActive
                              : 'border-white/15 bg-white/10 text-white/75 hover:bg-white/20 hover:text-white'
                              }`}
                          >
                            0{idx + 1}
                          </button>
                        );
                      })}
                    </div>
                  }
                />
              </motion.article>
            </AnimatePresence>
          </ScrollReveal>
        </div>
      ) : (
        /* Mobile / Compact Layout */
        <ScrollReveal direction="up" distance="24px" duration={700}>
          <div className="mx-auto max-w-xl">
            <div
              className="relative overflow-x-clip px-3 pt-2 pb-6 touch-pan-y"
              onTouchStart={handleMobileTouchStart}
              onTouchEnd={handleMobileTouchEnd}
              onTouchCancel={handleMobileTouchCancel}
              onMouseEnter={() => setIsAutoPaused(true)}
              onMouseLeave={() => setIsAutoPaused(false)}
            >
              <div className="relative grid grid-cols-1">
                {projects.map((project, idx) => {
                  const total = projects.length;
                  const offset = (idx - safeIndex + total) % total;
                  const isActive = offset === 0;
                  const theme = getProjectTheme(project, idx);

                  let deckClasses =
                    'pointer-events-none opacity-0 scale-[0.91] translate-y-4 z-0';
                  if (isActive) {
                    deckClasses =
                      'pointer-events-auto opacity-100 scale-100 translate-y-0 rotate-0 z-20 shadow-xl';
                  } else if (offset === 1) {
                    deckClasses =
                      'pointer-events-none opacity-85 scale-[0.965] translate-y-2 -rotate-[1.6deg] z-10 shadow-md';
                  } else if (offset === 2) {
                    deckClasses =
                      'pointer-events-none opacity-55 scale-[0.93] translate-y-3.5 rotate-[2.2deg] z-[5] shadow-xs';
                  }

                  return (
                    <article
                      key={project.id}
                      aria-hidden={!isActive}
                      inert={!isActive ? true : undefined}
                      className={`group col-start-1 row-start-1 relative flex flex-col justify-between rounded-3xl border ${theme.borderColor} ${theme.cardBg} p-5 sm:p-7 overflow-hidden transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${deckClasses}`}
                    >
                      <CardBackdrop theme={theme} />

                      <AutoAdvanceBar
                        activeKey={safeIndex}
                        isRunning={isActive && shouldAutoAdvance}
                        theme={theme}
                        show={isActive && projects.length > 1}
                      />

                      <div
                        className={`flex flex-1 flex-col justify-between transition-opacity duration-200 ${isActive ? 'opacity-100' : 'opacity-0 select-none'
                          }`}
                      >
                        <ProjectDetailBody
                          project={project}
                          theme={theme}
                          index={idx}
                          total={total}
                          compact
                          isActive={isActive}
                          animateDot={isActive && isInView}
                          footerEnd={
                            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/60">
                              Swipe card →
                            </span>
                          }
                        />
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {projects.length > 1 && (
              <div className="mt-2 flex justify-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#071f28]/85 px-2 py-1 text-white shadow-sm">
                  <button
                    type="button"
                    aria-label="Show previous project"
                    onClick={() => goToSlide(safeIndex - 1)}
                    className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/10 active:scale-95"
                  >
                    <ChevronLeft className="size-4" />
                  </button>

                  <div className="flex items-center gap-1.5 px-1">
                    {projects.map((project, idx) => {
                      const isSelected = idx === safeIndex;
                      return (
                        <button
                          key={project.id}
                          type="button"
                          aria-label={`Show project ${idx + 1}: ${project.title}`}
                          aria-current={isSelected ? 'true' : undefined}
                          onClick={() => goToSlide(idx)}
                          className={`h-2 cursor-pointer rounded-full transition-[width,opacity,background-color] duration-300 ${isSelected
                            ? 'w-7 bg-cyan-300 opacity-100'
                            : 'w-2 bg-white/40 opacity-50 hover:opacity-80'
                            }`}
                        />
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    aria-label="Show next project"
                    onClick={() => goToSlide(safeIndex + 1)}
                    className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/10 active:scale-95"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </ScrollReveal>
      )}

      {/* Interactive Project Cube Spotlight Modal (triggered by CLICK TO OPEN) */}
      {isCubeModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 bg-[#031015]/80 backdrop-blur-md"
            onClick={() => setIsCubeModalOpen(false)}
            data-lenis-prevent
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="cube-project-modal-title"
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-cyan-300/30 bg-[#061b23]/95 p-6 sm:p-8 text-white shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300">
                    Work Cube Inspector · 0{safeIndex + 1} / 0{projects.length}
                  </span>
                  <h3
                    id="cube-project-modal-title"
                    className="mt-1.5 font-cabinet text-2xl sm:text-3xl font-bold text-white"
                  >
                    {activeProject.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCubeModalOpen(false)}
                  aria-label="Close project spotlight"
                  className="rounded-full border border-white/15 p-2 text-white/70 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p className="mt-5 font-sora text-sm sm:text-base leading-relaxed text-slate-200/90">
                {activeProject.description}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {activeProject.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg border border-cyan-300/20 bg-cyan-400/10 px-3 py-1 font-mono text-xs text-cyan-100"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                <div className="flex items-center gap-2">
                  {projects.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => goToSlide(idx)}
                      className={`rounded-full border px-3 py-1 font-mono text-xs cursor-pointer transition-colors ${idx === safeIndex
                        ? 'border-cyan-300 bg-cyan-400 text-slate-950 font-bold'
                        : 'border-white/15 bg-white/5 text-white/70 hover:bg-white/15'
                        }`}
                    >
                      0{idx + 1}
                    </button>
                  ))}
                </div>

                <a
                  href={activeProject.link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-slate-950 hover:bg-white transition-colors"
                >
                  <span>
                    {activeProject.link?.includes('github.com')
                      ? 'Open Repository'
                      : 'Open Live Project'}
                  </span>
                  <FiArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};

export default Work;
