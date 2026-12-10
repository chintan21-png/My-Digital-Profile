import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { SCENE_ASSETS } from '../../config/sceneConfig';
import { getParticleQualityBudget, isWebGLAvailable } from '../../utils/deviceTier';

function SwarmStaticFallback() {
  return (
    <svg
      viewBox="0 0 1200 700"
      preserveAspectRatio="xMidYMid slice"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 1,
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="swarmFallbackGrad" cx="50%" cy="50%" r="52%">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.45" />
          <stop offset="55%" stopColor="var(--accent)" stopOpacity="0.14" />
          <stop offset="100%" stopColor="var(--bg)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="600" cy="350" rx="460" ry="260" fill="url(#swarmFallbackGrad)" />
      {Array.from({ length: 64 }, (_, i) => {
        const t = (i / 64) * Math.PI * 2;
        const spread = 130 + (i % 4) * 75;
        const x = 600 + Math.cos(t) * spread * 1.45;
        const y = 350 + Math.sin(t) * spread * 0.72;
        return (
          <polygon
            key={i}
            points={`${x},${y - 4} ${x - 3.5},${y + 3} ${x + 3.5},${y + 3}`}
            fill="var(--accent)"
            opacity={0.45 + (i % 3) * 0.2}
          />
        );
      })}
    </svg>
  );
}

/**
 * Scroll-bound 3D particle swarm field (`swarm-fragment-shape` + `swarm-fragment-material`).
 * Morphs deterministically across three formations as `progressRef.current` scrubs `0 -> 1`
 * in both forward and reverse directions, fading cleanly to near-black near `progress = 1`.
 */
export function SwarmNarrativeCanvas({ containerRef, progressRef, reducedMotion }) {
  const canvasRef = useRef(null);
  const webglOk = !reducedMotion && isWebGLAvailable();

  useEffect(() => {
    if (!webglOk) return undefined;
    const canvas = canvasRef.current;
    const host = containerRef?.current;
    if (!canvas || !host) return undefined;

    const budget = getParticleQualityBudget();
    const shapeCfg = SCENE_ASSETS['swarm-fragment-shape'];
    const matCfg = SCENE_ASSETS['swarm-fragment-material'];

    const count = budget.swarmCount;
    const isMobile = budget.isMobile;
    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(matCfg.darkBgHex);
    scene.fog = new THREE.FogExp2(matCfg.darkBgHex, 0.002);

    const camera = new THREE.PerspectiveCamera(60, width / Math.max(1, height), 0.1, 2000);
    camera.position.set(0, 0, 100);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5));

    let composer = null;
    let bloomPass = null;
    if (budget.enableBloom) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(
          Math.max(1, Math.floor(width * (isMobile ? 0.5 : budget.bloomResolutionScale))),
          Math.max(1, Math.floor(height * (isMobile ? 0.5 : budget.bloomResolutionScale)))
        ),
        matCfg.bloomStrengthDark,
        matCfg.bloomRadius,
        matCfg.bloomThreshold
      );
      composer.addPass(bloomPass);
    }

    const fragRadius = isMobile ? shapeCfg.fragmentRadiusMobile : shapeCfg.fragmentRadiusDesktop;
    const geometry = new THREE.TetrahedronGeometry(fragRadius);
    const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const instanced = new THREE.InstancedMesh(geometry, material, count);
    instanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(instanced);

    const phi1 = new Float32Array(count);
    const phi2 = new Float32Array(count);
    const phi3 = new Float32Array(count);
    const phi4 = new Float32Array(count);
    const positions = new Float32Array(count * 3);
    const GOLDEN = 1.618033988749895;
    const dummyColor = new THREE.Color();

    for (let i = 0; i < count; i++) {
      instanced.setColorAt(i, dummyColor.setHex(0xffffff));
      phi1[i] = i * GOLDEN * 0.1;
      phi2[i] = i * GOLDEN * GOLDEN * 0.073;
      phi3[i] = i * 0.037;
      phi4[i] = i * 0.091;
    }

    let isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const syncTheme = () => {
      isDark = document.documentElement.getAttribute('data-theme') !== 'light';
      const bgHex = isDark ? matCfg.darkBgHex : matCfg.lightBgHex;
      scene.background.setHex(bgHex);
      scene.fog.color.setHex(bgHex);
      scene.fog.density = isDark ? 0.002 : 0;
      if (bloomPass) {
        bloomPass.strength = isDark ? matCfg.bloomStrengthDark : 0;
      }
    };
    syncTheme();

    const themeObserver = new MutationObserver(syncTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    let isVisible = false;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
        });
      },
      { threshold: 0 }
    );
    io.observe(host);

    const handleResize = () => {
      const nw = host.clientWidth || window.innerWidth;
      const nh = Math.max(1, host.clientHeight || window.innerHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh, false);
      composer?.setSize(nw, nh);
      if (bloomPass) {
        bloomPass.resolution.set(nw, nh);
      }
    };
    window.addEventListener('resize', handleResize);

    const dummy = new THREE.Object3D();
    const target = new THREE.Vector3();
    const cur = new THREE.Vector3();
    const clock = new THREE.Clock();
    const speed = shapeCfg.speed;
    let rafId = 0;
    let lastProgress = -1;

    const renderFrame = (forceInstant = false) => {
      const a = clock.getElapsedTime();
      const s = progressRef?.current ?? 0;

      // Smoothly transition across the 3 particle morph shapes strictly from scroll progress `s`
      let w1 = 0;
      let w2 = 0;
      let w3 = 0;
      if (s < 0.22) {
        w1 = 1;
      } else if (s < 0.33) {
        w2 = (s - 0.22) / 0.11;
        w2 = w2 * w2 * (3 - 2 * w2);
        w1 = 1 - w2;
      } else if (s < 0.53) {
        w2 = 1;
      } else if (s < 0.67) {
        w3 = (s - 0.53) / 0.14;
        w3 = w3 * w3 * (3 - 2 * w3);
        w2 = 1 - w3;
      } else {
        w3 = 1;
      }

      const p = a * speed;
      // Near-black fade transition at the tail of the narrative (71.85s state)
      const tailFade = s < 0.89 ? 1 : Math.max(0, 1 - (s - 0.89) / 0.11);
      const tailExpand = s < 0.89 ? 1 : 1 + ((s - 0.89) / 0.11) * 2.5;

      const baseHue = isDark ? matCfg.accentHueDark : matCfg.accentHueLight;
      const baseSat = isDark ? 0.85 : 1.0;
      const baseLight = isDark ? 0.38 * tailFade : 0.36 * tailFade + (1 - tailFade);

      const jumpDetect = lastProgress >= 0 && Math.abs(s - lastProgress) > 0.15;
      lastProgress = s;

      for (let i = 0; i < count; i++) {
        let x1 = 0;
        let y1 = 0;
        let z1 = 0;
        if (w1 > 0) {
          const d = (phi1[i] + p) * 2.452;
          const u = (phi2[i] + p * 0.7) * 1.668;
          const k = phi3[i] + p * 1.3;
          const n = phi4[i] + p * 0.9;
          const v = 20 / (1.09 + Math.sin(u));
          x1 = Math.cos(d) * v + Math.cos(k) * 5;
          y1 = Math.sin(d) * v + Math.sin(k) * 5;
          z1 = Math.cos(u) * v + Math.sin(n * 7.3) * 0.3;
        }

        let x2 = 0;
        let y2 = 0;
        let z2 = 0;
        if (w2 > 0) {
          const shell = i % 8;
          const perShell = count / 8;
          const localIdx = Math.floor(i / 8);
          const stepY = 2 / perShell;
          const fibAngle = Math.PI * (3 - Math.sqrt(5));
          const sy = localIdx * stepY - 1 + stepY / 2;
          const sr = Math.sqrt(Math.max(0, 1 - sy * sy));
          const ang = localIdx * fibAngle + p * (0.8 - shell * 0.1);
          const rad = 8 + shell * 3.5 + Math.sin(p * 2 + shell) * 1.5;
          const bx = Math.cos(ang) * sr * rad;
          const by = sy * rad;
          const bz = Math.sin(ang) * sr * rad;
          const rx = Math.sin(p * 0.3) * 0.4;
          const ry = Math.cos(p * 0.3) * 0.4;
          const ny = by * Math.cos(rx) - bz * Math.sin(rx);
          const nz = by * Math.sin(rx) + bz * Math.cos(rx);
          x2 = bx * Math.cos(ry) - ny * Math.sin(ry);
          y2 = bx * Math.sin(ry) + ny * Math.cos(ry);
          z2 = nz;
        }

        const sparkle = Math.pow((Math.sin(a * 3 + i * 0.1) + 1) * 0.5, 20) * 0.3;
        const light12 = Math.min(1, baseLight + sparkle);

        let x3 = 0;
        let y3 = 0;
        let z3 = 0;
        let h3 = baseHue;
        let s3 = baseSat;
        let l3 = light12;

        if (w3 > 0) {
          const radScale = isMobile ? 90 : 155;
          const splitGap = isMobile ? 0.24 : 0.05;
          const ratio = (i + 0.5) / count;
          const zVal = 1 - 2 * ratio;
          const rPlane = Math.sqrt(Math.max(0, 1 - zVal * zVal));
          const golden = i * 2.399963229728653;
          let bx = Math.cos(golden) * rPlane;
          let by = Math.sin(golden) * rPlane;
          let bz = zVal;
          const powR = Math.pow(ratio, 0.78);
          bx *= powR * 1.42;
          by *= powR * 1.12;
          bz *= powR * 0.72;
          const az = Math.abs(bz);
          const ay = Math.abs(by);
          bx *= 1 - 0.22 * Math.pow(ay, 1.55);
          bx *= 1 - 0.1 * Math.max(0, -bz);
          by *= 1 - 0.06 * Math.max(0, -bz);
          bx *= 1 + 0.12 * Math.max(0, bz);
          by *= 1 + 0.05 * Math.max(0, bz);
          const sideSign = bx < 0 ? -1 : 1;
          bx += sideSign * splitGap * (0.75 + 0.25 * (1 - az));
          const cleft = Math.exp(-34 * bx * bx) * (1 - 0.15 * az);
          bx += sideSign * cleft * 0.12;
          by *= 1 - cleft * 0.1;

          const ang = Math.atan2(by, bx);
          const ridge =
            0.52 * Math.sin(ang * 7 + bz * 8) +
            0.3 * Math.sin(ang * 12 - bz * 9) +
            0.18 * Math.sin(bx * 7 + by * 6 - bz * 5);
          const shellGain = 1 + ridge * 4 * 0.03 * Math.pow(Math.min(1, powR), 1.9);
          const pulseWave = Math.max(
            0,
            0.55 * Math.sin(ang * 9 - a * 1.728 + bz * 8) +
              0.28 * Math.sin(bx * 6.2 + by * 6.8 - a * 1.866) +
              0.17 * Math.cos(Math.abs(bx) * 9.5 - bz * 10.5 - a * 1.298)
          );
          const ee = Math.pow(pulseWave, 2.1);
          const xPulse = Math.max(0, Math.sin(ratio * 220 - a * 8.52 + ang * 4));
          const yPulse = Math.max(0, Math.sin(ratio * 160 + a * 6 - bz * 7 + ang * 2.6));
          const at = Math.pow(0.64 * xPulse + 0.36 * yPulse, 2.3);
          const jit = 0.008 * Math.sin(i * 0.13 + a * 2.4) + 0.006 * Math.cos(i * 0.09 - a * 1.9);
          const rMul = radScale * shellGain;

          x3 = by * rMul + by * radScale * ee * 0.09 + by * radScale * at * 2.2 * 0.07 + by * radScale * jit;
          y3 = -(bz * rMul + bz * radScale * at * 2.2 * 0.045 + bz * radScale * jit * 0.8);
          z3 = bx * rMul + bx * radScale * ee * 0.09 + bx * radScale * at * 2.2 * 0.07 + bx * radScale * jit;

          if (isDark) {
            h3 = matCfg.accentHueDark - 0.07 * at;
            s3 = 0.85;
            l3 = 0.38 + 0.35 * at;
          } else {
            h3 = matCfg.accentHueLight - 0.08 * at;
            s3 = 1;
            l3 = 0.36 + 0.3 * at;
          }
        }

        target.set(
          (x1 * w1 + x2 * w2 + x3 * w3) * tailExpand,
          (y1 * w1 + y2 * w2 + y3 * w3) * tailExpand - (tailExpand - 1) * 50,
          (z1 * w1 + z2 * w2 + z3 * w3) * tailExpand
        );

        const i3 = i * 3;
        if (forceInstant || jumpDetect) {
          positions[i3] = target.x;
          positions[i3 + 1] = target.y;
          positions[i3 + 2] = target.z;
        } else {
          const lerpAlpha = 0.08 + (i % 100) * 0.0005;
          cur.set(positions[i3], positions[i3 + 1], positions[i3 + 2]).lerp(target, lerpAlpha);
          positions[i3] = cur.x;
          positions[i3 + 1] = cur.y;
          positions[i3 + 2] = cur.z;
        }

        const hue = baseHue * (1 - w3) + h3 * w3;
        const sat = baseSat * (1 - w3) + s3 * w3;
        let lit = light12 * (1 - w3) + l3 * w3;
        lit = isDark ? lit * tailFade : lit * tailFade + (1 - tailFade);

        dummyColor.setHSL(hue, sat, lit);
        dummy.matrix.makeTranslation(positions[i3], positions[i3 + 1], positions[i3 + 2]);
        instanced.setMatrixAt(i, dummy.matrix);
        instanced.setColorAt(i, dummyColor);
      }

      instanced.instanceMatrix.needsUpdate = true;
      if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
      instanced.rotation.x = -Math.PI / 2;
      instanced.rotation.y = 0;

      if (composer) composer.render();
      else renderer.render(scene, camera);
    };

    renderFrame(true);

    const loop = () => {
      rafId = window.requestAnimationFrame(loop);
      if (!isVisible) return;
      renderFrame(false);
    };
    loop();

    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      geometry.dispose();
      material.dispose();
      composer?.dispose();
      renderer.dispose();
    };
  }, [webglOk, containerRef, progressRef]);

  if (!webglOk) {
    return <SwarmStaticFallback />;
  }

  return <canvas ref={canvasRef} id="swarm-canvas" className="swarm-canvas" aria-hidden="true" />;
}
