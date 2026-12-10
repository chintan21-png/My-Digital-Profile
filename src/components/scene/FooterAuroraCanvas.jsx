import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { isWebGLAvailable } from '../../utils/deviceTier';

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform float uTime;
  uniform vec2 uResolution;
  uniform float u_theme;
  uniform vec2 uMouse;
  uniform float uTouchActive;
  varying vec2 vUv;

  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  void main() {
    vec2 uv = vUv;
    float dist = distance(uv, uMouse);
    float verticalConstraint = smoothstep(0.85, 0.4, uv.y);
    float ripple = smoothstep(0.4, 0.0, dist) * uTouchActive * verticalConstraint;
    vec2 vortex = vec2(sin(uTime * 2.0 + dist * 8.0), cos(uTime * 2.0 + dist * 8.0)) * ripple * 0.12;
    vec2 aspectUv = uv + vortex;

    float t = uTime * 0.15;
    float n1 = snoise(aspectUv * 3.0 + vec2(0.0, t * 0.2));
    float n2 = snoise(aspectUv * 1.2 - vec2(t * 0.5, 0.0));
    float n = n1 * 0.5 + n2 * 0.5;

    vec3 black = vec3(0.047, 0.047, 0.047);
    vec3 white = vec3(0.941, 0.949, 0.941);
    vec3 bg = mix(white, black, u_theme);

    vec3 green = vec3(0.0, 0.8, 0.333);
    vec3 brightEmerald = vec3(0.0, 1.0, 0.5);
    vec3 finalGreen = mix(green, brightEmerald, ripple);

    float mixVal = smoothstep(-0.5, 0.8, n);
    vec3 color = mix(bg, finalGreen, clamp(mixVal + ripple * 0.7, 0.0, 1.0));

    float topMask = smoothstep(0.92, 0.65, uv.y);
    float baseAlpha = smoothstep(0.85, 0.0, uv.y);
    float alpha = (baseAlpha + ripple * 0.5) * topMask;

    gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0));
  }
`;

/**
 * Interactive WebGL simplex-noise green aurora shader along the bottom of the footer.
 * Pauses offscreen via IntersectionObserver and falls back to CSS gradient on reduced motion.
 */
export function FooterAuroraCanvas({ footerRef, reducedMotion }) {
  const canvasRef = useRef(null);
  const webglOk = !reducedMotion && isWebGLAvailable();

  useEffect(() => {
    if (!webglOk) return undefined;
    const canvas = canvasRef.current;
    const footer = footerRef?.current;
    if (!canvas || !footer) return undefined;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(canvas.clientWidth || 1200, canvas.clientHeight || 260) },
      u_theme: { value: document.documentElement.getAttribute('data-theme') === 'light' ? 0 : 1 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uTouchActive: { value: 0 },
    };

    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const shaderMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
    });
    const quad = new THREE.Mesh(quadGeo, shaderMat);
    scene.add(quad);

    const syncTheme = () => {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      uniforms.u_theme.value = isLight ? 0 : 1;
    };
    const themeObserver = new MutationObserver(syncTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    syncTheme();

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (!width || !height) continue;
        renderer.setSize(width, height, false);
        uniforms.uResolution.value.set(width, height);
      }
    });
    ro.observe(canvas);

    let isVisible = false;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
        });
      },
      { threshold: 0.05 }
    );
    io.observe(footer);

    const targetMouse = new THREE.Vector2(0.5, 0.5);
    let touchStrength = 0;

    const updatePointer = (cx, cy) => {
      if (!isVisible) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetMouse.set((cx - rect.left) / rect.width, 1 - (cy - rect.top) / rect.height);
      touchStrength = 1;
    };

    const onMouseMove = (e) => updatePointer(e.clientX, e.clientY);
    const onTouchMove = (e) => {
      if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onLeave = () => {
      touchStrength = 0;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('mouseleave', onLeave);
    window.addEventListener('touchend', onLeave);

    let rafId = 0;
    const renderLoop = () => {
      rafId = window.requestAnimationFrame(renderLoop);
      if (!isVisible) return;
      uniforms.uTime.value += 0.012;
      uniforms.uMouse.value.lerp(targetMouse, 0.08);
      uniforms.uTouchActive.value += (touchStrength - uniforms.uTouchActive.value) * 0.05;
      if (touchStrength > 0) touchStrength = Math.max(0, touchStrength - 0.005);
      renderer.render(scene, camera);
    };
    renderLoop();

    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('touchend', onLeave);
      quadGeo.dispose();
      shaderMat.dispose();
      renderer.dispose();
    };
  }, [webglOk, footerRef]);

  if (!webglOk) {
    return <div className="footer-aurora-fallback" aria-hidden="true" />;
  }

  return (
    <>
      <div className="footer-aurora-fallback" aria-hidden="true" />
      <canvas ref={canvasRef} id="footer-canvas" className="footer-aurora-canvas" aria-hidden="true" />
    </>
  );
}
