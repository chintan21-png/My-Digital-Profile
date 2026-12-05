import { SCENE_CHAPTERS } from '../data/sceneConfig';

/**
 * Zero-rerender, layout-thrash-free scroll & 3D interaction state store.
 *
 * - Caches section DOM offsets only on resize/mutation/fonts-ready (never inside scroll frames).
 * - Maps `window.scrollY` deterministically and reversibly to `[0 .. chapters.length - 1]`
 *   so forward scroll, reverse scroll, and reload-at-progress always land cleanly.
 */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

const state = {
  scrollY: 0,
  maxScroll: 1,
  progress: 0, // 0..1 global scroll ratio
  chapterCursor: 0, // 0..(N-1) continuous float across DOM sections
  fromIndex: 0,
  toIndex: 0,
  localT: 0,
  warpIntensity: 0,
  velocity: 0,
  activeChapterId: SCENE_CHAPTERS[0].id,
  activeChapterIndex: 0,
  navbarTheme: SCENE_CHAPTERS[0].navbarTheme,
  activeProjectIndex: 0,
  activeSkillGroupIndex: 0,
  portalSpinOffset: 0,
  isMotionPaused: false,
  isWebGLFallback: false,
  pointerX: 0,
  pointerY: 0,
};

// Cached anchor Y positions (scrollY value where each chapter center/anchor aligns)
let cachedAnchors = SCENE_CHAPTERS.map((_, i) => i * 800);
let initialized = false;
let rafScrollId = null;
let lastScrollTime = 0;
let prevScrollY = 0;
let resizeObserver = null;
let mutationObserver = null;
let anchorTimer = null;

const scrollListeners = new Set();
const discreteListeners = new Set();

function emitScroll() {
  scrollListeners.forEach((fn) => {
    try {
      fn(state);
    } catch {
      // Ignore individual subscriber errors so frame loop stays resilient
    }
  });
}

function emitDiscrete() {
  const snapshot = {
    activeChapterId: state.activeChapterId,
    activeChapterIndex: state.activeChapterIndex,
    navbarTheme: state.navbarTheme,
    activeProjectIndex: state.activeProjectIndex,
    activeSkillGroupIndex: state.activeSkillGroupIndex,
    isMotionPaused: state.isMotionPaused,
    isWebGLFallback: state.isWebGLFallback,
  };
  discreteListeners.forEach((fn) => {
    try {
      fn(snapshot);
    } catch {
      // Ignore subscriber errors
    }
  });
}

/**
 * Computes and caches DOM scroll anchors for each chapter without running inside scroll frames.
 */
export function refreshScrollAnchors() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const docHeight = Math.max(
    document.documentElement.scrollHeight,
    document.body?.scrollHeight || 0
  );
  const vh = window.innerHeight || 900;
  const maxScroll = Math.max(1, docHeight - vh);
  state.maxScroll = maxScroll;

  const nextAnchors = SCENE_CHAPTERS.map((chapter, idx) => {
    if (idx === 0) return 0;
    const el = document.getElementById(chapter.sectionId);
    if (!el) return (idx / Math.max(1, SCENE_CHAPTERS.length - 1)) * maxScroll;

    const rect = el.getBoundingClientRect();
    const absTop = rect.top + window.scrollY;
    // Align chapter anchors cleanly with the section scroll offset
    return Math.min(maxScroll, Math.max(0, absTop - 95));
  });

  // Ensure strictly non-decreasing anchors for reversible interpolation
  for (let i = 1; i < nextAnchors.length; i++) {
    if (nextAnchors[i] <= nextAnchors[i - 1]) {
      nextAnchors[i] = nextAnchors[i - 1] + 40;
    }
  }

  cachedAnchors = nextAnchors;
  evaluateScroll(window.scrollY, true);
}

function scheduleAnchorRefresh() {
  if (anchorTimer !== null) window.clearTimeout(anchorTimer);
  anchorTimer = window.setTimeout(() => {
    anchorTimer = null;
    refreshScrollAnchors();
  }, 80);
}

let lastEvaluatedY = -1;
let lastLenisTickTime = 0;

/**
 * Evaluates deterministic scroll progress, chapter cursor, and transition warp.
 * Deduplicates redundant native scroll events when Lenis already evaluated the same frame.
 */
export function evaluateScroll(currentY = window.scrollY, forceEmit = false, fromLenis = false) {
  const now = performance.now();
  if (fromLenis) {
    lastLenisTickTime = now;
  } else if (!forceEmit && now - lastLenisTickTime < 14 && Math.abs(currentY - lastEvaluatedY) < 0.5) {
    return;
  }
  if (!forceEmit && Math.abs(currentY - lastEvaluatedY) < 0.1 && lastEvaluatedY >= 0) {
    return;
  }
  lastEvaluatedY = currentY;

  const dt = lastScrollTime ? Math.max(0.008, (now - lastScrollTime) / 1000) : 0.016;
  lastScrollTime = now;

  const maxScroll = Math.max(1, state.maxScroll);
  const clampedY = Math.min(maxScroll, Math.max(0, currentY));
  const rawVel = (clampedY - prevScrollY) / dt;
  prevScrollY = clampedY;

  state.scrollY = clampedY;
  state.progress = clamp01(clampedY / maxScroll);
  state.velocity = state.velocity * 0.72 + rawVel * 0.28;

  // Map clampedY across cached section anchors
  const lastIdx = cachedAnchors.length - 1;
  let fromIndex = 0;
  let toIndex = 0;
  let localT = 0;

  if (clampedY <= cachedAnchors[0]) {
    fromIndex = 0;
    toIndex = 0;
    localT = 0;
  } else if (clampedY >= cachedAnchors[lastIdx]) {
    fromIndex = lastIdx;
    toIndex = lastIdx;
    localT = 0;
  } else {
    for (let i = 0; i < lastIdx; i++) {
      const a0 = cachedAnchors[i];
      const a1 = cachedAnchors[i + 1];
      if (clampedY >= a0 && clampedY <= a1) {
        fromIndex = i;
        toIndex = i + 1;
        localT = clamp01((clampedY - a0) / Math.max(1, a1 - a0));
        break;
      }
    }
  }

  state.fromIndex = fromIndex;
  state.toIndex = toIndex;
  state.localT = localT;
  state.chapterCursor = fromIndex + localT;

  // Slit-scan warp peaks strictly inside the mid-transition corridor [0.18 .. 0.68]
  // so resting inside any section (#work, #about, #skills, #contact) stays razor-sharp (uWarp = 0)
  const targetChapter = SCENE_CHAPTERS[toIndex];
  const warpPeak = targetChapter?.warpPeak ?? 0;
  let bell = 0;
  if (fromIndex !== toIndex && localT > 0.18 && localT < 0.68) {
    const phase = (localT - 0.18) / 0.5;
    bell = Math.pow(Math.sin(phase * Math.PI), 2.4);
  }
  const velBoost = clamp01(Math.abs(state.velocity) / 4800) * 0.24;
  state.warpIntensity = clamp01(bell * warpPeak + velBoost);

  const discreteIdx = localT >= 0.45 ? toIndex : fromIndex;
  const activeChapter = SCENE_CHAPTERS[discreteIdx] || SCENE_CHAPTERS[0];

  const discreteChanged =
    activeChapter.id !== state.activeChapterId ||
    activeChapter.navbarTheme !== state.navbarTheme;

  if (discreteChanged) {
    state.activeChapterId = activeChapter.id;
    state.activeChapterIndex = discreteIdx;
    state.navbarTheme = activeChapter.navbarTheme;
    emitDiscrete();
  }

  if (forceEmit || scrollListeners.size > 0) {
    emitScroll();
  }
}

function handleScrollEvent() {
  if (rafScrollId === null) {
    rafScrollId = window.requestAnimationFrame(() => {
      rafScrollId = null;
      evaluateScroll(window.scrollY);
    });
  }
}

function handlePointerMove(e) {
  if (typeof window === 'undefined' || e.pointerType === 'touch') return;
  const w = window.innerWidth || 1;
  const h = window.innerHeight || 1;
  state.pointerX = (e.clientX / w) * 2 - 1;
  state.pointerY = (e.clientY / h) * 2 - 1;
}

export function initScrollProgressStore() {
  if (initialized || typeof window === 'undefined') return () => {};
  initialized = true;

  refreshScrollAnchors();

  window.addEventListener('scroll', handleScrollEvent, { passive: true });
  window.addEventListener('resize', scheduleAnchorRefresh, { passive: true });
  window.addEventListener('pointermove', handlePointerMove, { passive: true });

  if (typeof ResizeObserver !== 'undefined' && document.body) {
    resizeObserver = new ResizeObserver(scheduleAnchorRefresh);
    resizeObserver.observe(document.body);
  }

  if (typeof MutationObserver !== 'undefined') {
    const mainEl = document.querySelector('main') || document.body;
    if (mainEl) {
      mutationObserver = new MutationObserver(scheduleAnchorRefresh);
      mutationObserver.observe(mainEl, { childList: true, subtree: false });
    }
  }

  if (document.fonts?.ready) {
    document.fonts.ready.then(refreshScrollAnchors).catch(() => {});
  }

  return () => {
    window.removeEventListener('scroll', handleScrollEvent);
    window.removeEventListener('resize', scheduleAnchorRefresh);
    window.removeEventListener('pointermove', handlePointerMove);
    resizeObserver?.disconnect();
    mutationObserver?.disconnect();
    if (rafScrollId !== null) window.cancelAnimationFrame(rafScrollId);
    if (anchorTimer !== null) window.clearTimeout(anchorTimer);
    initialized = false;
  };
}

export function getScrollState() {
  return state;
}

export function subscribeScroll(fn) {
  scrollListeners.add(fn);
  fn(state);
  return () => scrollListeners.delete(fn);
}

export function subscribeDiscreteState(fn) {
  discreteListeners.add(fn);
  fn({
    activeChapterId: state.activeChapterId,
    activeChapterIndex: state.activeChapterIndex,
    navbarTheme: state.navbarTheme,
    activeProjectIndex: state.activeProjectIndex,
    activeSkillGroupIndex: state.activeSkillGroupIndex,
    isMotionPaused: state.isMotionPaused,
    isWebGLFallback: state.isWebGLFallback,
  });
  return () => discreteListeners.delete(fn);
}

export function setActiveProjectIndex(idx) {
  if (state.activeProjectIndex === idx) return;
  state.activeProjectIndex = idx;
  emitDiscrete();
  emitScroll();
}

export function setActiveSkillGroupIndex(idx) {
  if (state.activeSkillGroupIndex === idx) return;
  state.activeSkillGroupIndex = idx;
  state.portalSpinOffset += Math.PI * 0.35;
  emitDiscrete();
  emitScroll();
}

export function setMotionPaused(paused) {
  if (state.isMotionPaused === paused) return;
  state.isMotionPaused = paused;
  emitDiscrete();
  emitScroll();
}

export function setWebGLFallback(flag) {
  if (state.isWebGLFallback === flag) return;
  state.isWebGLFallback = flag;
  emitDiscrete();
}
