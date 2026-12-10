import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { SCENE_ASSETS } from '../../config/sceneConfig';
import { getParticleQualityBudget, isWebGLAvailable } from '../../utils/deviceTier';

/**
 * Static SVG/CSS fallback representing the hero's luminous white core and
 * concentric leaf-green triangular fragment orbits when WebGL is disabled
 * or reduced motion is requested.
 */
function HeroStaticFallback() {
  const flecks = Array.from({ length: 48 }, (_, i) => {
    const ring = i % 3;
    const radius = ring === 0 ? 195 : ring === 1 ? 280 : 375;
    const angle = (i * 137.508 * Math.PI) / 180;
    const cx = 500 + Math.cos(angle) * radius;
    const cy = 500 + Math.sin(angle) * radius;
    const size = ring === 0 ? 5 : 6;
    return (
      <polygon
        key={i}
        points={`${cx},${cy - size} ${cx - size * 0.85},${cy + size * 0.7} ${cx + size * 0.85},${cy + size * 0.7}`}
        fill="var(--accent)"
        opacity={ring === 0 ? 0.85 : ring === 1 ? 0.65 : 0.42}
        transform={`rotate(${(i * 47) % 360} ${cx} ${cy})`}
      />
    );
  });

  return (
    <div className="hero-static-fallback" aria-hidden="true">
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="xMidYMid slice"
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        <defs>
          <radialGradient id="heroCoreGlow" cx="50%" cy="50%" r="36%">
            <stop offset="0%" stopColor="var(--text)" stopOpacity="0.45" />
            <stop offset="45%" stopColor="var(--text)" stopOpacity="0.16" />
            <stop offset="100%" stopColor="var(--text)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="500" cy="500" r="320" fill="url(#heroCoreGlow)" />
        <path
          d="M500 280 C550 355, 645 450, 720 500 C645 550, 550 645, 500 720 C450 645, 355 550, 280 500 C355 450, 450 355, 500 280 Z"
          fill="var(--text)"
          fillOpacity="0.09"
          stroke="var(--text)"
          strokeOpacity="0.22"
          strokeDasharray="2 6"
          strokeWidth="1.5"
        />
        <circle cx="500" cy="500" r="195" fill="none" stroke="var(--accent)" strokeOpacity="0.35" strokeDasharray="3 9" strokeWidth="2" />
        <circle cx="500" cy="500" r="280" fill="none" stroke="var(--accent)" strokeOpacity="0.26" strokeDasharray="4 14" strokeWidth="2" />
        <circle cx="500" cy="500" r="375" fill="none" stroke="var(--accent)" strokeOpacity="0.18" strokeDasharray="5 18" strokeWidth="2" />
        {flecks}
      </svg>
    </div>
  );
}

/**
 * Real-time Three.js hero particle canvas (`hero-particle-shape` + `orbit-fragment-material`).
 * Renders a luminous 4-lobed white central point-cloud inside concentric, depth-layered
 * fluorescent green tetrahedral fragment orbits with restrained bloom and pointer parallax.
 */
export function HeroParticleCanvas({ containerRef, reducedMotion }) {
  const canvasRef = useRef(null);
  const webglOk = !reducedMotion && isWebGLAvailable();

  useEffect(() => {
    if (!webglOk) return undefined;
    const canvas = canvasRef.current;
    const host = containerRef?.current;
    if (!canvas || !host) return undefined;

    const budget = getParticleQualityBudget();
    const shapeCfg = SCENE_ASSETS['hero-particle-shape'];
    const matCfg = SCENE_ASSETS['orbit-fragment-material'];

    const count = budget.heroCount;
    const getFov = () => (window.innerWidth < 768 ? 100 : window.innerWidth < 1024 ? 80 : 60);
    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(matCfg.darkBgHex);
    scene.fog = new THREE.FogExp2(matCfg.darkBgHex, 0.01);

    const camera = new THREE.PerspectiveCamera(getFov(), width / Math.max(1, height), 0.1, 2000);
    camera.position.set(0, 60, -0.1);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: 'high-performance',
      alpha: true,
    });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(budget.dpr);

    let bloomPass = null;
    let composer = null;
    if (budget.enableBloom) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(
          Math.max(1, Math.floor(width * budget.bloomResolutionScale)),
          Math.max(1, Math.floor(height * budget.bloomResolutionScale))
        ),
        matCfg.bloomStrengthDark,
        matCfg.bloomRadius,
        matCfg.bloomThreshold
      );
      composer.addPass(bloomPass);
    }

    const fragRadius = budget.isMobile ? shapeCfg.fragmentRadiusMobile : shapeCfg.fragmentRadiusDesktop;
    const geometry = new THREE.TetrahedronGeometry(fragRadius);
    const material = new THREE.MeshBasicMaterial({ color: matCfg.baseColorHex });
    const instanced = new THREE.InstancedMesh(geometry, material, count);
    instanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(instanced);

    const h1 = new Float32Array(count);
    const h2 = new Float32Array(count);
    const r1 = new Float32Array(count);
    const r2 = new Float32Array(count);
    const isOuter = new Uint8Array(count);
    const phiCore = new Float32Array(count);
    const positions = new Float32Array(count * 3);
    const dummyColor = new THREE.Color();

    for (let i = 0; i < count; i++) {
      instanced.setColorAt(i, dummyColor.setHex(0xffffff));
      const w = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
      const c = ((Math.cos(i * 78.233) * 29183.1928) % 1 + 1) % 1;
      h1[i] = w;
      h2[i] = c;
      r1[i] = w;
      r2[i] = c;
      isOuter[i] = Math.floor(w + 0.75);
      phiCore[i] = Math.acos(1 - 2 * w);
    }

    let isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const syncTheme = () => {
      isDark = document.documentElement.getAttribute('data-theme') !== 'light';
      const bgHex = isDark ? matCfg.darkBgHex : matCfg.lightBgHex;
      scene.background.setHex(bgHex);
      scene.fog.color.setHex(bgHex);
      scene.fog.density = isDark ? 0.01 : 0.0;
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

    let isVisible = true;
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
      camera.fov = getFov();
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh, false);
      if (composer) composer.setSize(nw, nh);
      if (bloomPass) {
        bloomPass.resolution.set(
          Math.max(1, Math.floor(nw * budget.bloomResolutionScale)),
          Math.max(1, Math.floor(nh * budget.bloomResolutionScale))
        );
      }
    };
    window.addEventListener('resize', handleResize);

    const dummy = new THREE.Object3D();
    const targetPos = new THREE.Vector3();
    const curPos = new THREE.Vector3();
    const clock = new THREE.Clock();
    const scale = shapeCfg.scale;
    const speed = shapeCfg.speed;
    const density = shapeCfg.density;
    const chaos = shapeCfg.chaos;
    let rafId = 0;

    // Seed initial particle positions immediately so frame 1 is fully formed
    const updateParticles = (t, instantLerp = false) => {
      camera.position.set(0, 60, -0.1);
      camera.lookAt(0, 0, 0);

      for (let i = 0; i < count; i++) {
        const pRatio = i / count;
        const d = r1[i];
        const g = r2[i];
        const outer = isOuter[i];
        const phi = phiCore[i];

        const theta = 2 * Math.PI * g * density + t * 0.5;
        const lobe = 1 + 0.3 * Math.sin(phi * 6 + t) * Math.cos(theta * 4);
        const radCore = scale * 0.35 * lobe;
        const cx = radCore * Math.sin(phi) * Math.cos(theta);
        const cy = radCore * Math.cos(phi);
        const cz = radCore * Math.sin(phi) * Math.sin(theta);

        const bandIdx = Math.floor(g * density);
        const twist = Math.sin(d * Math.PI) * 2;
        const angle = pRatio * Math.PI * 2 * density + bandIdx * 0.5 + t * 0.2 + twist;
        const orbitR = scale * 0.5 + bandIdx * scale * 0.06;
        const dt = (d + t * 0.05) % 1;
        const oy = (dt - 0.5) * scale * 2.8;
        const env = Math.pow(Math.sin(dt * Math.PI), 0.5);
        const ox = Math.cos(angle) * orbitR * env;
        const oz = Math.sin(angle) * orbitR * env;

        let tx = cx * (1 - outer) + ox * outer;
        let ty = cy * (1 - outer) + oy * outer;
        let tz = cz * (1 - outer) + oz * outer;

        if (chaos > 0) {
          tx += (h1[i] - 0.5) * scale * chaos;
          ty += (h2[i] - 0.5) * scale * chaos;
          tz += (((h1[i] * h2[i]) % 1) - 0.5) * scale * chaos;
        }

        targetPos.set(tx, ty, tz);
        const idx3 = i * 3;
        if (instantLerp) {
          positions[idx3] = tx;
          positions[idx3 + 1] = ty;
          positions[idx3 + 2] = tz;
        } else {
          const lerpAlpha = 0.055 + (i % 100) * 0.0005;
          curPos.set(positions[idx3], positions[idx3 + 1], positions[idx3 + 2]);
          curPos.lerp(targetPos, lerpAlpha);
          positions[idx3] = curPos.x;
          positions[idx3 + 1] = curPos.y;
          positions[idx3 + 2] = curPos.z;
        }

        const hueOffset = d * 0.1 - 0.05;
        const wavePhase = outer ? dt * 50 - t * 8 : phi * 10 - t * 5;
        const pulse = Math.pow((Math.sin(wavePhase) + 1) * 0.5, 30);
        const sat = 0.8 + pulse * 0.2;

        let amp = 1;
        if (outer) {
          if (pulse > 0.045) {
            amp = pulse * 1.45;
            dummyColor.setHSL(matCfg.accentHue + hueOffset, sat, isDark ? pulse * 0.78 : pulse * 0.42);
          } else {
            amp = 0;
            dummyColor.setHSL(0, 0, 0);
          }
        } else {
          const lightness = Math.min(0.84, 0.18 + pulse * 0.44 + 0.14);
          if (isDark) {
            dummyColor.setHSL(0, 0, lightness);
          } else {
            dummyColor.setHSL(matCfg.accentHue + hueOffset, sat, lightness * 0.72 + 0.1);
          }
        }

        curPos.set(positions[idx3], positions[idx3 + 1], positions[idx3 + 2]);
        const dist = curPos.distanceTo(camera.position);
        const nearFade = Math.min(1, Math.max(0, (dist - 10) / 10));
        const finalScale = nearFade * amp;

        dummy.position.copy(curPos);
        dummy.scale.set(finalScale, finalScale, finalScale);
        dummy.updateMatrix();
        instanced.setMatrixAt(i, dummy.matrix);
        instanced.setColorAt(i, dummyColor);
      }

      instanced.instanceMatrix.needsUpdate = true;
      if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
      if (composer) composer.render();
      else renderer.render(scene, camera);
    };

    updateParticles(0.5, true);

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (!isVisible) return;
      const t = clock.getElapsedTime() * speed + 0.5;
      updateParticles(t, false);
    };
    tick();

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
  }, [webglOk, containerRef]);

  if (!webglOk) {
    return <HeroStaticFallback />;
  }

  return <canvas ref={canvasRef} id="hero-canvas" aria-hidden="true" />;
}
