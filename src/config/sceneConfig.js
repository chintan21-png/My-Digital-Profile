/**
 * Editable 3D particle geometry, material, bloom, and adaptive quality slots.
 * Stable asset keys (`hero-particle-shape`, `orbit-fragment-material`, etc.)
 * allow swapping procedural parameters or external GLB/mesh overrides without
 * touching scene logic.
 */

export const SCENE_ASSETS = {
  'hero-particle-shape': {
    id: 'hero-particle-shape',
    label: 'Hero Irregular Point-Cloud Core & Concentric Orbit Geometry',
    geometryType: 'TetrahedronGeometry',
    fragmentRadiusDesktop: 0.25,
    fragmentRadiusMobile: 0.36,
    scale: 50,
    speed: 0.158,
    density: 1,
    chaos: 0,
    glbUrl: null, // Optional external GLB mesh replacement slot
  },
  'orbit-fragment-material': {
    id: 'orbit-fragment-material',
    label: 'Fluorescent Leaf-Green Orbital Fragment & Restrained Bloom Material',
    baseColorHex: 0xffffff,
    accentHue: 0.35,
    darkBgHex: 0x0c0c0c,
    lightBgHex: 0xfdfdfd,
    bloomStrengthDark: 0.78,
    bloomRadius: 0.4,
    bloomThreshold: 0.15,
  },
  'particles-card-shape': {
    id: 'particles-card-shape',
    label: 'Work Card 03 Containment-Ring Plasma Particles',
    coreRadius: 15,
    ringCount: 6,
    energyFlow: 2,
    plasmaIntensity: 0.9,
    fragmentRadius: 0.22,
    bloomStrength: 0.62,
  },
  'swarm-fragment-shape': {
    id: 'swarm-fragment-shape',
    label: 'Full-Screen Narrative Swarm Field Geometry',
    geometryType: 'TetrahedronGeometry',
    fragmentRadiusDesktop: 0.45,
    fragmentRadiusMobile: 0.6,
    speed: 0.303,
  },
  'swarm-fragment-material': {
    id: 'swarm-fragment-material',
    label: 'Full-Screen Narrative Swarm Material & Bloom',
    accentHueDark: 0.35,
    accentHueLight: 0.36,
    darkBgHex: 0x0a0a0a,
    lightBgHex: 0xfdfdfd,
    bloomStrengthDark: 0.55,
    bloomRadius: 0.4,
    bloomThreshold: 0.0,
  },
  'footer-aurora-shader': {
    id: 'footer-aurora-shader',
    label: 'Footer Simplex-Noise Emerald Aurora Shader',
    greenRgb: [0.0, 0.8, 0.333],
    emeraldRgb: [0.0, 1.0, 0.5],
    darkBgRgb: [0.047, 0.047, 0.047],
    lightBgRgb: [0.941, 0.949, 0.941],
  },
};

export const PARTICLE_QUALITY_BUDGETS = {
  high: {
    maxDpr: 1.5,
    heroCount: 14000,
    cardCount: 7000,
    swarmCount: 14000,
    enableBloom: true,
    bloomResolutionScale: 1,
  },
  medium: {
    maxDpr: 1.25,
    heroCount: 8500,
    cardCount: 4500,
    swarmCount: 8000,
    enableBloom: true,
    bloomResolutionScale: 0.75,
  },
  low: {
    maxDpr: 1.0,
    heroCount: 4500,
    cardCount: 3000,
    swarmCount: 3600,
    enableBloom: false,
    bloomResolutionScale: 0.5,
  },
};
