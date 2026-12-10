import { useEffect, useRef, useState } from 'react';

/**
 * Interactive 2D Canvas Simple Pendulum simulation for Work Item 05 (Physics Notebook).
 * Syncs with dark/light theme, pauses when offscreen, and pauses oscillation under reduced motion.
 */
export function PendulumPreview({ reducedMotion }) {
  const canvasRef = useRef(null);
  const lengthRef = useRef(1.5);
  const angleRef = useRef(45);
  const [length, setLength] = useState(1.5);
  const [angle, setAngle] = useState(45);

  useEffect(() => {
    lengthRef.current = length;
  }, [length]);

  useEffect(() => {
    angleRef.current = angle;
  }, [angle]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = canvas.parentElement?.clientWidth || 500;
    let height = canvas.parentElement?.clientHeight || 375;
    let cx = width / 2;
    let lenScale = Math.min(width, height) * 0.4;

    const resize = () => {
      if (!canvas.parentElement) return;
      width = canvas.parentElement.clientWidth || 500;
      height = canvas.parentElement.clientHeight || 375;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = width / 2;
      lenScale = Math.min(width, height) * 0.4;
    };
    resize();

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    let isVisible = false;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
        });
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    let time = 0;
    let rafId = 0;

    const drawFrame = (advanceTime) => {
      ctx.clearRect(0, 0, width, height);

      const L = lengthRef.current;
      const A = angleRef.current;
      if (advanceTime) {
        const omega = Math.sqrt(9.8 / (L * 10));
        time += omega * 0.1;
      }

      const maxAngle = (A * Math.PI) / 180;
      const currentAngle = reducedMotion ? maxAngle * 0.65 : maxAngle * Math.sin(time);

      const pivotY = Math.max(36, height * 0.1);
      const controlsHeight = width < 500 ? 64 : 78;
      const maxAllowedHeight = Math.max(pivotY + 40, height - controlsHeight - 16);
      const maxTheoreticalVisualLen = lenScale * (3.0 / 1.5) * 0.6;
      const scaleAdjustment =
        maxTheoreticalVisualLen > maxAllowedHeight - pivotY
          ? (maxAllowedHeight - pivotY) / maxTheoreticalVisualLen
          : 1;

      const visualLen = lenScale * (L / 1.5) * 0.6 * scaleAdjustment;
      const endX = cx + Math.sin(currentAngle) * visualLen;
      const endY = pivotY + Math.cos(currentAngle) * visualLen;

      const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
      const colorLine = isDark ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.16)';
      const colorMain = isDark ? '#EAEAEA' : '#111111';
      const colorAccent = isDark ? '#00E065' : '#00CC55';
      const shadowAccent = isDark ? 'rgba(0, 224, 101, 0.42)' : 'rgba(0, 204, 85, 0.38)';

      // Pivot bar
      ctx.strokeStyle = colorLine;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 30, pivotY);
      ctx.lineTo(cx + 30, pivotY);
      ctx.stroke();

      // String
      ctx.strokeStyle = colorMain;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, pivotY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      // Pivot dot
      ctx.fillStyle = colorMain;
      ctx.beginPath();
      ctx.arc(cx, pivotY, 4, 0, Math.PI * 2);
      ctx.fill();

      // Angle arc
      ctx.strokeStyle = shadowAccent;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, pivotY, visualLen, Math.PI / 2 - maxAngle, Math.PI / 2 + maxAngle);
      ctx.stroke();

      // Bob
      ctx.save();
      ctx.fillStyle = colorAccent;
      ctx.shadowBlur = 16;
      ctx.shadowColor = shadowAccent;
      ctx.beginPath();
      ctx.arc(endX, endY, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    drawFrame(false);

    if (reducedMotion) {
      return () => {
        io.disconnect();
        ro.disconnect();
      };
    }

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (!isVisible) return;
      drawFrame(true);
    };
    tick();

    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
    };
  }, [reducedMotion, length, angle]);

  return (
    <div className="pendulum-card-inner">
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '100%', display: 'block' }}
        aria-label="Interactive simple pendulum physics simulation"
      />
      <div className="pendulum-controls">
        <div className="pendulum-control-group">
          <label htmlFor="pendulum-length">
            Length: <span>{length.toFixed(1)}m</span>
          </label>
          <input
            id="pendulum-length"
            type="range"
            min="0.5"
            max="3.0"
            step="0.1"
            value={length}
            onChange={(e) => setLength(parseFloat(e.target.value))}
          />
        </div>
        <div className="pendulum-control-group">
          <label htmlFor="pendulum-angle">
            Angle: <span>{angle}°</span>
          </label>
          <input
            id="pendulum-angle"
            type="range"
            min="10"
            max="90"
            step="1"
            value={angle}
            onChange={(e) => setAngle(parseInt(e.target.value, 10))}
          />
        </div>
      </div>
    </div>
  );
}
