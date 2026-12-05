import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  SCENE_CHAPTERS,
  SCENE_HUD,
  WORK_CUBE_ACCENTS,
} from '../../data/sceneConfig';
import { getDeviceQualityProfile, prefersReducedMotion } from '../../utils/deviceTier';
import {
  getScrollState,
  setWebGLFallback,
  subscribeScroll,
} from '../../utils/scrollProgressStore';
import {
  buildAtmosphericParticles,
  buildContactEndingGroup,
  buildIndustrialHeroGroup,
  buildMonolithPassageGroup,
  buildNarrativeGateGroup,
  buildPortalRingGroup,
  buildWorkCubeGroup,
} from './sceneBuilders';

// Single-pass vertical slit-scan & subtle chromatic warp post-FX shader (matches ref2.webp)
const POST_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const POST_FRAG = /* glsl */ `
  uniform sampler2D tScene;
  uniform float uWarp;
  uniform float uTime;
  varying vec2 vUv;

  float hash1(float n) {
    return fract(sin(n) * 43758.5453123);
  }

  void main() {
    vec2 uv = vUv;

    if (uWarp > 0.005) {
      float band = floor(uv.x * 160.0);
      float n1 = hash1(band + floor(uTime * 1.5) * 0.13);
      float n2 = sin(uv.x * 28.0 + uTime * 0.8) * 0.5 + 0.5;
      // Vertical slit-scan pixel stretch pulls vertical bands downward/upward smoothly
      float stretch = mix(0.5, 0.08 + 0.84 * n1, uWarp);
      float pulledY = mix(uv.y, stretch * 0.72 + n2 * 0.18, uWarp * 0.82);
      uv.y = clamp(pulledY, 0.002, 0.998);

      float chroma = uWarp * 0.0065;
      float r = texture2D(tScene, vec2(clamp(uv.x + chroma, 0.0, 1.0), uv.y)).r;
      float g = texture2D(tScene, uv).g;
      float b = texture2D(tScene, vec2(clamp(uv.x - chroma, 0.0, 1.0), uv.y)).b;
      vec3 col = vec3(r, g, b);

      // Subtle chromatic vertical flicker filament
      float spark = smoothstep(0.96, 1.0, n1) * uWarp * 0.25;
      col += vec3(0.28, 0.88, 0.55) * spark;
      gl_FragColor = vec4(col, 1.0);
      return;
    }

    vec3 col = texture2D(tScene, uv).rgb;
    // Ultra-light vignette for cinematic depth
    float dist = distance(uv, vec2(0.5));
    float vig = 1.0 - smoothstep(0.45, 0.95, dist) * 0.28;
    gl_FragColor = vec4(col * vig, 1.0);
  }
`;

// Pre-allocated math scratch objects for zero-GC animation loop
const _bgColA = new THREE.Color();
const _bgColB = new THREE.Color();
const _fogColA = new THREE.Color();
const _fogColB = new THREE.Color();
const _ambColA = new THREE.Color();
const _ambColB = new THREE.Color();
const _keyColA = new THREE.Color();
const _keyColB = new THREE.Color();
const _rimColA = new THREE.Color();
const _rimColB = new THREE.Color();
const _partColA = new THREE.Color();
const _partColB = new THREE.Color();
const _cubeTargetCol = new THREE.Color();
const _camPos = new THREE.Vector3();
const _lookAt = new THREE.Vector3();

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Fixed full-viewport real-time 3D world synchronized deterministically to scroll progress.
 * Implements adaptive device tiers, FPS watchdog, chapter culling, reduced-motion static frames,
 * and automatic fallback if WebGL fails or loses context.
 */
export function CinematicWorldCanvas({ onReady }) {
  const canvasRef = useRef(null);
  const onReadyRef = useRef(onReady);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let profile = getDeviceQualityProfile();
    let reducedMotion = prefersReducedMotion();

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: profile.antialias,
        alpha: false,
        powerPreference: 'high-performance',
        stencil: false,
        depth: true,
      });
    } catch {
      setWebGLFallback(true);
      onReadyRef.current?.(false);
      return undefined;
    }

    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = false; // Procedural emissive/lighting avoids expensive shadow map passes

    let width = Math.max(1, window.innerWidth);
    let height = Math.max(1, window.innerHeight);
    let activeDpr = Math.min(window.devicePixelRatio || 1, profile.maxDpr);
    renderer.setPixelRatio(activeDpr);
    renderer.setSize(width, height, false);

    // ── Scene, Fog & Camera ────────────────────────────────────────────────
    const scene = new THREE.Scene();
    const firstChap = SCENE_CHAPTERS[0];
    scene.background = new THREE.Color(firstChap.bgHex);
    scene.fog = new THREE.FogExp2(firstChap.fogHex, firstChap.fogDensity);

    const camera = new THREE.PerspectiveCamera(firstChap.camera.fov, width / height, 0.1, 120);
    scene.add(camera);

    // ── Shared Cinematic Lighting (3 lights total across whole world) ──────
    const ambientLight = new THREE.AmbientLight(firstChap.ambientHex, firstChap.ambientIntensity);
    const keyLight = new THREE.DirectionalLight(firstChap.keyHex, firstChap.keyIntensity);
    keyLight.position.set(4.5, 8.0, 6.0);
    const rimLight = new THREE.DirectionalLight(firstChap.rimHex, firstChap.rimIntensity);
    rimLight.position.set(-5.0, 3.0, -4.0);
    scene.add(ambientLight, keyLight, rimLight);

    // ── Build All Modular Procedural Chapters ──────────────────────────────
    const disposables = { geometries: [], materials: [] };

    const heroGroup = buildIndustrialHeroGroup(profile, disposables);
    const monolithGroup = buildMonolithPassageGroup(profile, disposables);
    const workBuilt = buildWorkCubeGroup(profile, disposables);
    const narrativeBuilt = buildNarrativeGateGroup(profile, disposables);
    const portalBuilt = buildPortalRingGroup(profile, disposables);
    const contactBuilt = buildContactEndingGroup(disposables);
    const particlesBuilt = buildAtmosphericParticles(profile, disposables);

    scene.add(
      heroGroup,
      monolithGroup,
      workBuilt.group,
      narrativeBuilt.group,
      portalBuilt.group,
      contactBuilt.group,
      particlesBuilt.points
    );

    // ── Lightweight Half-Res Post-FX Setup (active ONLY during warp > 0.008) ──
    const postScale = 0.65;
    let postTarget = new THREE.WebGLRenderTarget(
      Math.max(1, Math.round(width * activeDpr * postScale)),
      Math.max(1, Math.round(height * activeDpr * postScale)),
      {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        depthBuffer: true,
        stencilBuffer: false,
      }
    );
    const postScene = new THREE.Scene();
    const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const postGeo = new THREE.BufferGeometry();
    postGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)
    );
    postGeo.setAttribute(
      'uv',
      new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2)
    );
    const postMat = new THREE.ShaderMaterial({
      uniforms: {
        tScene: { value: postTarget.texture },
        uWarp: { value: 0 },
        uTime: { value: 0 },
      },
      vertexShader: POST_VERT,
      fragmentShader: POST_FRAG,
      depthTest: false,
      depthWrite: false,
    });
    const postQuad = new THREE.Mesh(postGeo, postMat);
    postScene.add(postQuad);
    disposables.geometries.push(postGeo);
    disposables.materials.push(postMat);

    let usePostFx = profile.enablePostWarp && !reducedMotion;

    // ── Initialize Smooth State Directly at Current Scroll (reload-at-progress)
    const initialScroll = getScrollState();
    let smoothCursor = initialScroll.chapterCursor;
    let smoothWarp = initialScroll.warpIntensity;
    let smoothPtrX = initialScroll.pointerX;
    let smoothPtrY = initialScroll.pointerY;
    let smoothCubeRotY = initialScroll.activeProjectIndex * (Math.PI * 0.5);
    let smoothPortalSpin = initialScroll.portalSpinOffset;
    let elapsed = 0;

    // ── FPS Watchdog & Resize ──────────────────────────────────────────────
    let slowFrames = 0;
    let watchdogDowngraded = false;

    const handleResize = () => {
      profile = getDeviceQualityProfile();
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      activeDpr = watchdogDowngraded
        ? 1
        : Math.min(window.devicePixelRatio || 1, profile.maxDpr);
      renderer.setPixelRatio(activeDpr);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      usePostFx = !watchdogDowngraded && profile.enablePostWarp && !reducedMotion;
      if (postTarget) {
        postTarget.setSize(
          Math.max(1, Math.round(width * activeDpr * postScale)),
          Math.max(1, Math.round(height * activeDpr * postScale))
        );
      }
      renderFrame(0.016);
    };

    /** Evaluates scene state deterministically at `cursor` and renders one frame. */
    function renderFrame(dt) {
      const s = getScrollState();
      const targetCursor = s.chapterCursor;

      if (reducedMotion || s.isMotionPaused) {
        smoothCursor = targetCursor;
        smoothWarp = 0;
        smoothPtrX = 0;
        smoothPtrY = 0;
      } else {
        // Tight tracking lock avoids double-damping lag on top of Lenis momentum
        const damp = 1 - Math.exp(-dt * 24.0);
        smoothCursor += (targetCursor - smoothCursor) * damp;
        smoothWarp += (s.warpIntensity - smoothWarp) * (1 - Math.exp(-dt * 16.0));
        const ptrDamp = 1 - Math.exp(-dt * 6.5);
        smoothPtrX += (s.pointerX - smoothPtrX) * ptrDamp;
        smoothPtrY += (s.pointerY - smoothPtrY) * ptrDamp;
        elapsed += dt;
      }

      // Compute integer chapter indices + fractional progress from smoothCursor
      const maxIdx = SCENE_CHAPTERS.length - 1;
      const clampedCursor = Math.min(maxIdx, Math.max(0, smoothCursor));
      const idxA = Math.min(maxIdx, Math.floor(clampedCursor));
      const idxB = Math.min(maxIdx, idxA + 1);
      const t = clampedCursor - idxA;

      const chA = SCENE_CHAPTERS[idxA];
      const chB = SCENE_CHAPTERS[idxB];

      // 1. Interpolate Palette, Fog, and Lighting
      _bgColA.set(chA.bgHex);
      _bgColB.set(chB.bgHex);
      scene.background.copy(_bgColA).lerp(_bgColB, t);

      _fogColA.set(chA.fogHex);
      _fogColB.set(chB.fogHex);
      scene.fog.color.copy(_fogColA).lerp(_fogColB, t);
      scene.fog.density = chA.fogDensity + (chB.fogDensity - chA.fogDensity) * t;

      _ambColA.set(chA.ambientHex);
      _ambColB.set(chB.ambientHex);
      ambientLight.color.copy(_ambColA).lerp(_ambColB, t);
      ambientLight.intensity = chA.ambientIntensity + (chB.ambientIntensity - chA.ambientIntensity) * t;

      _keyColA.set(chA.keyHex);
      _keyColB.set(chB.keyHex);
      keyLight.color.copy(_keyColA).lerp(_keyColB, t);
      keyLight.intensity = chA.keyIntensity + (chB.keyIntensity - chA.keyIntensity) * t;

      _rimColA.set(chA.rimHex);
      _rimColB.set(chB.rimHex);
      rimLight.color.copy(_rimColA).lerp(_rimColB, t);
      rimLight.intensity = chA.rimIntensity + (chB.rimIntensity - chA.rimIntensity) * t;

      _partColA.set(chA.particleHex);
      _partColB.set(chB.particleHex);
      particlesBuilt.mat.uniforms.uColor.value.copy(_partColA).lerp(_partColB, t);
      particlesBuilt.mat.uniforms.uOpacity.value =
        chA.particleOpacity + (chB.particleOpacity - chA.particleOpacity) * t;
      particlesBuilt.mat.uniforms.uTime.value = elapsed;

      // 2. Interpolate Camera Position, LookAt & Responsive Portrait Framing
      const isNarrow = width < 768;
      const fovBoost = isNarrow ? 7.0 : 0.0;
      const zPullback = isNarrow ? 2.2 : 0.0;

      _camPos.set(
        chA.camera.pos[0] + (chB.camera.pos[0] - chA.camera.pos[0]) * t,
        chA.camera.pos[1] + (chB.camera.pos[1] - chA.camera.pos[1]) * t,
        chA.camera.pos[2] + (chB.camera.pos[2] - chA.camera.pos[2]) * t + zPullback
      );
      _lookAt.set(
        chA.camera.lookAt[0] + (chB.camera.lookAt[0] - chA.camera.lookAt[0]) * t,
        chA.camera.lookAt[1] + (chB.camera.lookAt[1] - chA.camera.lookAt[1]) * t,
        chA.camera.lookAt[2] + (chB.camera.lookAt[2] - chA.camera.lookAt[2]) * t
      );

      // Subtle desktop pointer parallax + slow ambient breathing
      const parallaxAmp = profile.isTouch || reducedMotion || s.isMotionPaused ? 0 : 1;
      const driftX = parallaxAmp * (smoothPtrX * 0.48 + Math.sin(elapsed * 0.32) * 0.14);
      const driftY = parallaxAmp * (-smoothPtrY * 0.32 + Math.cos(elapsed * 0.25) * 0.08);
      _camPos.x += driftX;
      _camPos.y += driftY;

      camera.position.copy(_camPos);
      camera.lookAt(_lookAt);

      const targetFov = chA.camera.fov + (chB.camera.fov - chA.camera.fov) * t + fovBoost;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }

      // Position keyLight & atmospheric particle volume relative to camera
      keyLight.position.set(_camPos.x + 5, _camPos.y + 8, _camPos.z + 6);
      rimLight.position.set(_camPos.x - 5, _camPos.y + 3, _camPos.z - 6);
      particlesBuilt.points.position.set(_camPos.x, _camPos.y, _camPos.z - 8.5);

      // 3. Chapter Visibility Culling & Per-Chapter Reversible Choreography
      heroGroup.visible = clampedCursor < 1.35;
      monolithGroup.visible = clampedCursor > 0.15 && clampedCursor < 1.85;
      workBuilt.group.visible = clampedCursor > 0.45 && clampedCursor < 2.25;
      narrativeBuilt.group.visible = clampedCursor > 1.35 && clampedCursor < 3.95;
      portalBuilt.group.visible = clampedCursor > 2.85 && clampedCursor < 4.95;
      contactBuilt.group.visible = clampedCursor > 3.85;

      // Work Cube (Chapter 1) rotation & project accent tinting
      if (workBuilt.group.visible) {
        const targetCubeRot = s.activeProjectIndex * (Math.PI * 0.5) + clampedCursor * 0.65;
        smoothCubeRotY += (targetCubeRot - smoothCubeRotY) * (reducedMotion ? 1 : 1 - Math.exp(-dt * 8.0));
        workBuilt.cubeGroup.rotation.y = smoothCubeRotY + elapsed * 0.18 + smoothPtrX * 0.28;
        workBuilt.cubeGroup.rotation.x = 0.28 + Math.sin(elapsed * 0.4) * 0.08 - smoothPtrY * 0.18;
        workBuilt.innerMesh.rotation.y = -elapsed * 0.35;
        workBuilt.wireMesh.rotation.z = elapsed * 0.25;

        const accentHex = WORK_CUBE_ACCENTS[s.activeProjectIndex % WORK_CUBE_ACCENTS.length];
        _cubeTargetCol.set(accentHex);
        workBuilt.coreMat.color.lerp(_cubeTargetCol, 0.12);
        workBuilt.coreMat.emissive.lerp(_cubeTargetCol, 0.12);
      }

      // Narrative Gate (Chapters 2 & 3) gate swing, sunbeams, explorer gait & drifting petals
      if (narrativeBuilt.group.visible) {
        const gateOpen = smoothstep(1.35, 2.05, clampedCursor);
        const gateAngle = gateOpen * 1.38; // Swing open up to ~79 deg
        narrativeBuilt.leftGate.rotation.y = -gateAngle;
        narrativeBuilt.rightGate.rotation.y = gateAngle;

        // Explorer moves gently along walkway between About (2.0) and Experience (3.0)
        const walkProgress = smoothstep(1.65, 3.15, clampedCursor);
        narrativeBuilt.explorerGroup.position.z = 0.5 - walkProgress * 11.5;
        const stride = Math.sin(walkProgress * Math.PI * 10.0 + elapsed * 0.8) * 0.35;
        narrativeBuilt.leftLeg.rotation.x = stride;
        narrativeBuilt.rightLeg.rotation.x = -stride;
        narrativeBuilt.leftArm.rotation.x = -stride * 0.6;
        narrativeBuilt.rightArm.rotation.x = stride * 0.6;

        narrativeBuilt.rayMat.uniforms.uTime.value = elapsed;
        narrativeBuilt.lavaShaderMat.uniforms.uTime.value = elapsed;
        narrativeBuilt.petalMat.uniforms.uTime.value = elapsed;
      }

      // Circular Stone Portal Ring (Chapter 4 — Skills)
      if (portalBuilt.group.visible) {
        smoothPortalSpin +=
          (s.portalSpinOffset - smoothPortalSpin) * (reducedMotion ? 1 : 1 - Math.exp(-dt * 6.5));
        const baseRot = clampedCursor * 0.45 + smoothPortalSpin + elapsed * 0.08;
        portalBuilt.ringPivot.rotation.z = baseRot;
        portalBuilt.ringPivot.rotation.x = smoothPtrY * 0.14;
        portalBuilt.ringPivot.rotation.y = smoothPtrX * 0.14;
        portalBuilt.vortexMat.uniforms.uTime.value = elapsed;
        portalBuilt.vortexMat.uniforms.uSpin.value = smoothPortalSpin;
      }

      // Contact Vertical Light Curtain (Chapter 5)
      if (contactBuilt.group.visible) {
        contactBuilt.curtainMat.uniforms.uTime.value = elapsed;
      }

      // 4. Direct swapchain render when steady; offscreen slit-scan FBO ONLY during transition warp
      if (usePostFx && smoothWarp > 0.008) {
        postMat.uniforms.uWarp.value = smoothWarp;
        postMat.uniforms.uTime.value = elapsed;
        renderer.setRenderTarget(postTarget);
        renderer.render(scene, camera);
        renderer.setRenderTarget(null);
        renderer.render(postScene, postCam);
      } else {
        renderer.setRenderTarget(null);
        renderer.render(scene, camera);
      }
    }

    // ── Loop & Power-Saving Lifecycle ──────────────────────────────────────
    let rafId = 0;
    let lastTime = performance.now();
    let destroyed = false;

    const tick = (now) => {
      rafId = 0;
      if (destroyed || document.hidden) return;

      const s = getScrollState();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const frameStart = performance.now();
      renderFrame(dt);
      const frameCost = performance.now() - frameStart;

      // Adaptive FPS Watchdog: downgrade gracefully if render work spikes on weak GPUs
      if (!watchdogDowngraded && frameCost > 26) {
        slowFrames++;
        if (slowFrames >= 24) {
          watchdogDowngraded = true;
          usePostFx = false;
          activeDpr = 1;
          renderer.setPixelRatio(1);
          renderer.setSize(width, height, false);
        }
      } else {
        slowFrames = Math.max(0, slowFrames - 1);
      }

      if (!reducedMotion && !s.isMotionPaused) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const wakeLoop = () => {
      if (destroyed || document.hidden) return;
      const s = getScrollState();
      if (reducedMotion || s.isMotionPaused) {
        // Static single-frame update when motion is paused or reduced
        renderFrame(0.016);
        return;
      }
      if (!rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    // Listen to scroll updates (important when paused/reduced-motion to keep static frame synced!)
    const unsubScroll = subscribeScroll(() => {
      const s = getScrollState();
      if (reducedMotion || s.isMotionPaused) {
        renderFrame(0.016);
      } else {
        wakeLoop();
      }
    });

    const handleVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        wakeLoop();
      }
    };

    const motionMql = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const handleMotionChange = (e) => {
      reducedMotion = e.matches;
      usePostFx = !watchdogDowngraded && profile.enablePostWarp && !reducedMotion;
      if (reducedMotion && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      renderFrame(0.016);
      wakeLoop();
    };

    const handleContextLost = (e) => {
      e.preventDefault();
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      setWebGLFallback(true);
    };

    const handleContextRestored = () => {
      setWebGLFallback(false);
      handleResize();
      wakeLoop();
    };

    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);
    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);
    motionMql?.addEventListener?.('change', handleMotionChange);

    setWebGLFallback(false);
    renderFrame(0.016);
    onReadyRef.current?.(true);
    wakeLoop();

    return () => {
      destroyed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      unsubScroll();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      motionMql?.removeEventListener?.('change', handleMotionChange);

      for (const g of disposables.geometries) g.dispose();
      for (const m of disposables.materials) m.dispose();
      postTarget?.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-label={SCENE_HUD.a11y.canvasLabel}
      role="img"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full block"
    />
  );
}

export default CinematicWorldCanvas;
