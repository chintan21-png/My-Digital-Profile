/**
 * Single editable configuration layer for the 3D scroll-driven portfolio world,
 * replaceable GLB asset slots, chapter palettes, camera choreography, and HUD labels.
 *
 * Replaceable asset slots (`SCENE_ASSET_SLOTS`) keep stable IDs so real GLB models
 * can be dropped into `glbUrl` later without modifying any scene or section code.
 */

export const SCENE_HUD = {
  brandMonogram: 'cn.',
  brandFull: 'Chintan Nakum',
  heroScrollCue: '[SCROLL] TO UNFOLD',
  workOpenCue: 'CLICK TO OPEN',
  keepScrollingCue: '[ KEEP SCROLLING ]',
  portalRingLabel: 'ORBITAL STACK DIAL',
  endingThanks: 'Thanks for visiting.',
  attribution:
    '2026 © CHINTAN NAKUM · REAL-TIME 3D SCROLL ARCHITECTURE · PROCEDURAL WEBGL ENGINE',
  motionToggle: {
    pauseLabel: 'Pause 3D motion',
    resumeLabel: 'Resume 3D motion',
    pausedBadge: '3D Paused',
    activeBadge: '3D Live',
  },
  fallbackNotice: 'Atmospheric CSS backdrop active (WebGL disabled or reduced motion)',
  a11y: {
    canvasLabel: 'Interactive 3D architectural scroll backdrop',
    chapterNavLabel: 'Jump to portfolio chapter',
    progressRingLabel: 'Scroll progress indicator and quick chapter navigation',
  },
};

/**
 * Stable replaceable 3D asset slots.
 * Set `glbUrl` to a valid `.glb` path (or Draco-compressed GLB) when swapping
 * in bespoke external meshes; procedural builders remain active as fallbacks.
 */
export const SCENE_ASSET_SLOTS = {
  'scene-industrial-hero': {
    id: 'scene-industrial-hero',
    label: 'Industrial Catwalk & Truss Hero',
    glbUrl: null,
    proceduralFallback: true,
    scale: [1, 1, 1],
    position: [0, 0, 0],
    rotation: [0, 0, 0],
  },
  'scene-monolith-passage': {
    id: 'scene-monolith-passage',
    label: 'Monolith Atmospheric Passage',
    glbUrl: null,
    proceduralFallback: true,
    scale: [1, 1, 1],
    position: [0, 0, -28],
    rotation: [0, 0, 0],
  },
  'scene-portfolio-cube': {
    id: 'scene-portfolio-cube',
    label: 'Central Interactive Work Cube',
    glbUrl: null,
    proceduralFallback: true,
    scale: [1, 1, 1],
    position: [0, 0, -60],
    rotation: [0, 0, 0],
  },
  'scene-narrative-gate': {
    id: 'scene-narrative-gate',
    label: 'Warm Sandstone Corridor & Ornate Gates',
    glbUrl: null,
    proceduralFallback: true,
    scale: [1, 1, 1],
    position: [0, 0, -104],
    rotation: [0, 0, 0],
  },
  'scene-portal-ring': {
    id: 'scene-portal-ring',
    label: 'Circular Stone Portal Ring',
    glbUrl: null,
    proceduralFallback: true,
    scale: [1, 1, 1],
    position: [0, 0, -148],
    rotation: [0, 0, 0],
  },
  'scene-contact-ending': {
    id: 'scene-contact-ending',
    label: 'Vertical Chromatic Light Curtain Finale',
    glbUrl: null,
    proceduralFallback: true,
    scale: [1, 1, 1],
    position: [0, 0, -186],
    rotation: [0, 0, 0],
  },
};

/**
 * Ordered chapter keyframes anchored to real DOM sections (`sectionId`).
 * Scroll progress maps deterministically across these section boundaries,
 * supporting forward scroll, reverse scroll, and reload-at-any-progress.
 */
export const SCENE_CHAPTERS = [
  {
    id: 'hero',
    sectionId: 'top',
    code: '00',
    label: 'Industrial Opening',
    navLabel: 'Home',
    theme: 'dark-teal',
    navbarTheme: 'dark',
    bgHex: '#07222a',
    fogHex: '#0c3743',
    fogDensity: 0.038,
    ambientHex: '#356d7c',
    ambientIntensity: 0.85,
    keyHex: '#a5e4f3',
    keyIntensity: 1.5,
    rimHex: '#f5b963',
    rimIntensity: 0.9,
    particleHex: '#f7c474',
    particleOpacity: 0.78,
    warpPeak: 0.0,
    camera: {
      pos: [0.35, 1.4, 9.2],
      lookAt: [0.0, 0.9, -4.0],
      fov: 46,
    },
  },
  {
    id: 'work',
    sectionId: 'work',
    code: '01',
    label: 'Featured Work',
    navLabel: 'Work',
    theme: 'dark-teal',
    navbarTheme: 'dark',
    bgHex: '#061c24',
    fogHex: '#0b323e',
    fogDensity: 0.036,
    ambientHex: '#2f6574',
    ambientIntensity: 0.9,
    keyHex: '#bfefff',
    keyIntensity: 1.75,
    rimHex: '#38bdf8',
    rimIntensity: 1.35,
    particleHex: '#9ee8ff',
    particleOpacity: 0.7,
    warpPeak: 0.82,
    camera: {
      pos: [0.0, 0.65, -51.0],
      lookAt: [0.0, 0.45, -60.5],
      fov: 44,
    },
  },
  {
    id: 'about',
    sectionId: 'about',
    code: '02',
    label: 'Narrative Gate',
    navLabel: 'About',
    theme: 'warm-beige',
    navbarTheme: 'light',
    bgHex: '#c6a283',
    fogHex: '#d9b99c',
    fogDensity: 0.032,
    ambientHex: '#f5dec6',
    ambientIntensity: 1.35,
    keyHex: '#fff0dc',
    keyIntensity: 2.1,
    rimHex: '#c97848',
    rimIntensity: 1.15,
    particleHex: '#b9382c',
    particleOpacity: 0.85,
    warpPeak: 0.85,
    camera: {
      pos: [0.0, 1.55, -93.2],
      lookAt: [0.0, 1.25, -112.0],
      fov: 48,
    },
  },
  {
    id: 'experience',
    sectionId: 'experience',
    code: '03',
    label: 'Career Path',
    navLabel: 'Experience',
    theme: 'amber-dark',
    navbarTheme: 'dark',
    bgHex: '#20100d',
    fogHex: '#3a1a12',
    fogDensity: 0.04,
    ambientHex: '#8d533c',
    ambientIntensity: 0.95,
    keyHex: '#ffba82',
    keyIntensity: 1.7,
    rimHex: '#ff6d3d',
    rimIntensity: 1.25,
    particleHex: '#ff9666',
    particleOpacity: 0.82,
    warpPeak: 0.25,
    camera: {
      pos: [0.0, 1.25, -116.5],
      lookAt: [0.0, 1.0, -132.0],
      fov: 46,
    },
  },
  {
    id: 'skills',
    sectionId: 'skills',
    code: '04',
    label: 'Portal Arsenal',
    navLabel: 'Skills',
    theme: 'portal-teal',
    navbarTheme: 'dark',
    bgHex: '#071b22',
    fogHex: '#0d2f39',
    fogDensity: 0.033,
    ambientHex: '#336b78',
    ambientIntensity: 0.95,
    keyHex: '#7dd3fc',
    keyIntensity: 1.6,
    rimHex: '#2dd4bf',
    rimIntensity: 1.65,
    particleHex: '#5eead4',
    particleOpacity: 0.78,
    warpPeak: 0.78,
    camera: {
      pos: [0.0, 0.25, -136.5],
      lookAt: [0.0, 0.1, -152.0],
      fov: 45,
    },
  },
  {
    id: 'contact',
    sectionId: 'contact',
    code: '05',
    label: 'Contact & Finale',
    navLabel: 'Contact',
    theme: 'dark-teal',
    navbarTheme: 'dark',
    bgHex: '#05151b',
    fogHex: '#092630',
    fogDensity: 0.036,
    ambientHex: '#275a68',
    ambientIntensity: 0.85,
    keyHex: '#93c5fd',
    keyIntensity: 1.4,
    rimHex: '#38bdf8',
    rimIntensity: 1.3,
    particleHex: '#bae6fd',
    particleOpacity: 0.72,
    warpPeak: 0.88,
    camera: {
      pos: [0.0, 0.5, -175.0],
      lookAt: [0.0, 0.45, -195.0],
      fov: 45,
    },
  },
];

export const WORK_CUBE_ACCENTS = [
  '#3b82f6', // Project 1: Bizconnect Azure
  '#a855f7', // Project 2: Taskfyer Amethyst
  '#10b981', // Project 3: Premier Zone Emerald
  '#f59e0b', // Fallback: Amber
];
