/**
 * Device capability detection, WebGL readiness check, and adaptive quality budgeting
 * tuned for locked 60–120fps scrolling on both mobile devices and Retina/HiDPI laptops.
 */

export function isWebGLAvailable() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { powerPreference: 'high-performance' }) ||
      canvas.getContext('webgl', { powerPreference: 'high-performance' }) ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Returns a quality profile: 'high' | 'medium' | 'low' along with
 * exact rendering budgets (maxDpr, particleCount, enablePostWarp, antialias).
 * Capping WebGL DPR to 1.0 (mobile) and 1.25 (laptop/desktop) dramatically cuts GPU
 * fragment fill-rate while DOM typography remains full native Retina sharpness.
 */
export function getDeviceQualityProfile() {
  if (typeof window === 'undefined') {
    return {
      tier: 'medium',
      isMobile: false,
      isTouch: false,
      maxDpr: 1.15,
      particleCount: 95,
      petalCount: 36,
      enablePostWarp: true,
      antialias: false,
    };
  }

  const width = window.innerWidth || 1280;
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isTouch =
    window.matchMedia?.('(pointer: coarse)')?.matches ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0;

  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  const saveData = Boolean(navigator.connection?.saveData);
  const reduced = prefersReducedMotion();

  let tier = 'high';
  if (reduced || saveData || cores <= 2 || memory <= 2) {
    tier = 'low';
  } else if (isMobile || isTablet || cores <= 4 || memory <= 4) {
    tier = 'medium';
  }

  if (tier === 'low') {
    return {
      tier: 'low',
      isMobile,
      isTouch,
      maxDpr: 1,
      particleCount: 48,
      petalCount: 20,
      enablePostWarp: false,
      antialias: false,
    };
  }

  if (tier === 'medium') {
    return {
      tier: 'medium',
      isMobile,
      isTouch,
      maxDpr: isMobile ? 1.0 : 1.15,
      particleCount: isMobile ? 70 : 110,
      petalCount: isMobile ? 28 : 42,
      enablePostWarp: !isMobile, // Mobile renders straight to swapchain for zero FBO overhead
      antialias: false,
    };
  }

  return {
    tier: 'high',
    isMobile,
    isTouch,
    maxDpr: Math.min(window.devicePixelRatio || 1, 1.25),
    particleCount: 150,
    petalCount: 56,
    enablePostWarp: true,
    antialias: false,
  };
}
