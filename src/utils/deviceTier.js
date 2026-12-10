import { PARTICLE_QUALITY_BUDGETS } from '../config/sceneConfig';

/**
 * Device capability detection, WebGL readiness check, and adaptive particle budgets.
 * Scales particle density and pixel ratio cleanly across mobile and desktop tiers
 * while honoring prefers-reduced-motion.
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

export function getParticleQualityBudget() {
  if (typeof window === 'undefined') {
    return { tier: 'medium', isMobile: false, reducedMotion: false, ...PARTICLE_QUALITY_BUDGETS.medium };
  }

  const width = window.innerWidth || 1280;
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  const saveData = Boolean(navigator.connection?.saveData);
  const reducedMotion = prefersReducedMotion();

  let tier = 'high';
  if (reducedMotion || saveData || cores <= 2 || memory <= 2) {
    tier = 'low';
  } else if (isMobile || isTablet || cores <= 4 || memory <= 4) {
    tier = 'medium';
  }

  const budget = PARTICLE_QUALITY_BUDGETS[tier];
  const deviceDpr = window.devicePixelRatio || 1;
  return {
    tier,
    isMobile,
    reducedMotion,
    ...budget,
    dpr: Math.min(deviceDpr, isMobile ? 1.0 : budget.maxDpr),
  };
}
