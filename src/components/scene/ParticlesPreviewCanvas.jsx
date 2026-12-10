import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { SCENE_ASSETS } from '../../config/sceneConfig';
import { getParticleQualityBudget, isWebGLAvailable } from '../../utils/deviceTier';

function ParticlesCardFallback() {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at center, rgba(0,224,101,0.12) 0%, var(--surface) 75%)',
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 400 300" style={{ width: '82%', height: '82%' }}>
        {[58, 76, 94, 112, 130].map((rx, idx) => (
          <ellipse
            key={rx}
            cx="200"
            cy="150"
            rx={rx}
            ry={rx * 0.48}
            fill="none"
            stroke="#9ee8ff"
            strokeOpacity={0.62 - idx * 0.08}
            strokeWidth="1.5"
            strokeDasharray={idx % 2 === 0 ? '3 5' : '2 6'}
          />
        ))}
        <circle cx="200" cy="150" r="22" fill="#e0f2fe" fillOpacity="0.22" stroke="#bae6fd" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

/**
 * Interactive WebGL containment-ring particle preview for Work Item 03 (Particles 2.0).
 * Pauses automatically when scrolled offscreen and honors reduced-motion preferences.
 */
export function ParticlesPreviewCanvas({ reducedMotion }) {
  const hostRef = useRef(null);
  const webglOk = !reducedMotion && isWebGLAvailable();

  useEffect(() => {
    if (!webglOk) return undefined;
    const host = hostRef.current;
    if (!host) return undefined;

    const budget = getParticleQualityBudget();
    const cfg = SCENE_ASSETS['particles-card-shape'];
    const count = budget.cardCount;
    const width = host.clientWidth || 560;
    const height = host.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.01);

    const camera = new THREE.PerspectiveCamera(60, width / Math.max(1, height), 0.1, 2000);
    const camDist = budget.isMobile ? 35 : 58;
    camera.position.set(0, camDist, camDist);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: true,
    });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    host.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 2;
    controls.enableZoom = false;
    controls.enablePan = false;

    let composer = null;
    let bloomPass = null;
    if (budget.enableBloom) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(Math.max(1, width), Math.max(1, height)),
        cfg.bloomStrength,
        0.35,
        0.25
      );
      composer.addPass(bloomPass);
    }

    const geometry = new THREE.TetrahedronGeometry(cfg.fragmentRadius);
    const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const instanced = new THREE.InstancedMesh(geometry, material, count);
    instanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(instanced);

    const positions = new Float32Array(count * 3);
    const dummy = new THREE.Object3D();
    const target = new THREE.Vector3();
    const cur = new THREE.Vector3();
    const col = new THREE.Color();

    const { coreRadius, ringCount, energyFlow, plasmaIntensity } = cfg;
    const groupSize = Math.max(1, Math.floor(count / (ringCount + 2)));

    // Seed initial particle positions directly onto ring & core orbits for crisp frame 1
    for (let i = 0; i < count; i++) {
      const group = Math.floor(i / groupSize);
      if (group < ringCount) {
        const idx = i % groupSize;
        const angle = (idx / groupSize) * Math.PI * 2;
        const rad = coreRadius + group * 2;
        const yBase = Math.sin((group * Math.PI) / ringCount) * 8;
        positions[i * 3] = Math.cos(angle) * rad;
        positions[i * 3 + 1] = yBase;
        positions[i * 3 + 2] = Math.sin(angle) * rad;
      } else {
        const idx = i % groupSize;
        const phi = (idx / groupSize) * Math.PI * 2;
        const theta = Math.acos((2 * ((idx * 7) % groupSize)) / groupSize - 1);
        const coreRad = coreRadius * 0.4;
        positions[i * 3] = coreRad * Math.sin(theta) * Math.cos(phi);
        positions[i * 3 + 1] = coreRad * Math.cos(theta);
        positions[i * 3 + 2] = coreRad * Math.sin(theta) * Math.sin(phi);
      }
      instanced.setColorAt(i, col.setHex(0x88ccff));
    }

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

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: rw, height: rh } = entry.contentRect;
        if (!rw || !rh) continue;
        camera.aspect = rw / rh;
        camera.updateProjectionMatrix();
        const dist = Math.max(32, Math.min(60, rw * 0.12));
        camera.position.set(0, dist, dist);
        renderer.setSize(rw, rh, false);
        composer?.setSize(rw, rh);
        if (bloomPass) bloomPass.resolution.set(rw, rh);
      }
    });
    ro.observe(host);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible) return;

      clock.getDelta();
      const u = clock.getElapsedTime();
      controls.update();

      for (let i = 0; i < count; i++) {
        const group = Math.floor(i / groupSize);
        if (group < ringCount) {
          const idx = i % groupSize;
          const angle = (idx / groupSize) * Math.PI * 2 + u * energyFlow * (group % 2 === 0 ? 1 : -1);
          const rad = coreRadius + group * 2;
          const yBase = Math.sin((group * Math.PI) / ringCount) * 8;
          const yWave = Math.sin(u * 3 + group) * 0.5;
          target.set(
            Math.cos(angle) * rad + Math.cos(u * 2 + idx) * 0.3,
            yBase + yWave,
            Math.sin(angle) * rad + Math.sin(u * 2 + idx) * 0.3
          );
          const pulse = 0.5 + 0.5 * Math.sin(u * 4 + group);
          col.setRGB(0.3 + pulse * 0.5, 0.5 + pulse * 0.3, 0.9 + pulse * 0.1);
        } else if (group === ringCount) {
          const idx = i % groupSize;
          const phi = (idx / groupSize) * Math.PI * 2;
          const theta = Math.acos((2 * ((idx * 7) % groupSize)) / groupSize - 1);
          const coreRad = coreRadius * 0.4 * (1 + 0.3 * Math.sin(u * 6)) + Math.sin(u * 8 + idx * 0.1) * 0.8;
          target.set(
            coreRad * Math.sin(theta) * Math.cos(phi + u * energyFlow * 2),
            coreRad * Math.cos(theta),
            coreRad * Math.sin(theta) * Math.sin(phi + u * energyFlow * 2)
          );
          const glow = 0.7 + 0.3 * Math.sin(u * 10 + idx * 0.5);
          col.setRGB(0.5 + glow * 0.5, 0.8 + glow * 0.2, 1.0).multiplyScalar(plasmaIntensity);
        } else {
          const idx = i % groupSize;
          const arcT = (idx / groupSize + u * energyFlow * 0.5) % 1;
          const fromRing = Math.floor(u * 2) % ringCount;
          const toRing = (fromRing + 2) % ringCount;
          const rStart = coreRadius + fromRing * 2;
          const rEnd = coreRadius + toRing * 2;
          const rad = rStart + (rEnd - rStart) * arcT;
          const angle = idx * 0.5 + u * energyFlow;
          const jitter = Math.sin(idx * 10 + u * 20) * 0.5;
          target.set(
            Math.cos(angle) * rad + jitter,
            Math.sin(arcT * Math.PI) * 6 + Math.sin(idx * 3) * 2,
            Math.sin(angle) * rad + jitter
          );
          const fade = Math.sin(arcT * Math.PI) * plasmaIntensity;
          col.setRGB(0.6 * fade, 0.8 * fade, 1.0 * fade);
        }

        const i3 = i * 3;
        cur.set(positions[i3], positions[i3 + 1], positions[i3 + 2]).lerp(target, 0.1);
        positions[i3] = cur.x;
        positions[i3 + 1] = cur.y;
        positions[i3 + 2] = cur.z;

        dummy.position.copy(cur);
        dummy.updateMatrix();
        instanced.setMatrixAt(i, dummy.matrix);
        instanced.setColorAt(i, col);
      }

      instanced.instanceMatrix.needsUpdate = true;
      if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
      if (composer) composer.render();
      else renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      controls.dispose();
      geometry.dispose();
      material.dispose();
      composer?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [webglOk]);

  if (!webglOk) {
    return <ParticlesCardFallback />;
  }

  return (
    <div
      ref={hostRef}
      id="particles-container"
      style={{ width: '100%', height: '100%', background: '#070707' }}
      aria-label="Interactive 3D particle containment rings preview"
    />
  );
}
