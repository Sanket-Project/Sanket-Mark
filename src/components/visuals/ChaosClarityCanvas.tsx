import { type MutableRefObject, useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface ChaosClarityCanvasProps {
  /** Divider position as a 0–1 fraction of width, read every frame. */
  splitRef: MutableRefObject<number>;
  className?: string;
}

/**
 * One canvas, two worlds. Left of the divider: a bullwhip cascade — four echelons whose
 * order variance amplifies upstream, flashing stockouts and overstock. Right: SANKET's
 * calm conformal P10–P90 band with a P50 forecast, actuals landing inside it and signal
 * packets flowing forward. Both halves are drawn every frame and clipped at the divider.
 * Pauses offscreen; renders one static frame under reduced motion.
 */
export function ChaosClarityCanvas({ splitRef, className }: ChaosClarityCanvasProps) {
  const prefersReduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    const start = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (prefersReduced) draw(4);
    };

    // Deterministic pseudo-noise built from incommensurate sines.
    const noise = (x: number, t: number, seed: number) =>
      Math.sin(x * 0.021 + t * 1.7 + seed) * 0.55 +
      Math.sin(x * 0.047 - t * 2.3 + seed * 2.1) * 0.3 +
      Math.sin(x * 0.11 + t * 3.9 + seed * 3.7) * 0.15;

    const drawGrid = () => {
      ctx.strokeStyle = 'rgba(148,163,184,0.07)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 6; i++) {
        const y = Math.round((h / 6) * i) + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    };

    const drawChaos = (t: number) => {
      const mid = h * 0.52;
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, 'rgba(120, 53, 15, 0.22)');
      grad.addColorStop(1, 'rgba(120, 53, 15, 0.04)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      drawGrid();

      // Target safety-stock corridor
      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = 'rgba(148,163,184,0.35)';
      ctx.beginPath();
      ctx.moveTo(0, mid - h * 0.16);
      ctx.lineTo(w, mid - h * 0.16);
      ctx.moveTo(0, mid + h * 0.16);
      ctx.lineTo(w, mid + h * 0.16);
      ctx.stroke();
      ctx.setLineDash([]);

      // Bullwhip: each upstream echelon amplifies variance and lags the signal.
      const echelons = [
        { amp: 0.06, color: 'rgba(253, 230, 138, 0.55)', lag: 0 },
        { amp: 0.11, color: 'rgba(251, 191, 36, 0.6)', lag: 0.35 },
        { amp: 0.18, color: 'rgba(245, 158, 11, 0.7)', lag: 0.7 },
        { amp: 0.27, color: 'rgba(239, 68, 68, 0.75)', lag: 1.05 },
      ];
      const alerts: Array<{ x: number; y: number; over: boolean }> = [];
      echelons.forEach((e, k) => {
        ctx.beginPath();
        ctx.lineWidth = k === 3 ? 2 : 1.5;
        ctx.strokeStyle = e.color;
        for (let x = 0; x <= w; x += 4) {
          const jitter = k === 3 ? Math.sin(x * 0.9 + t * 14) * 2.5 : 0;
          const y = mid + noise(x, t - e.lag, k * 1.3) * h * e.amp + jitter;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          if (k === 3 && x % 96 === 0 && Math.abs(y - mid) > h * 0.17) {
            alerts.push({ x, y, over: y < mid });
          }
        }
        ctx.stroke();
      });

      // Stockout / overstock flashes
      alerts.forEach((a, i) => {
        const pulse = (Math.sin(t * 6 + i) + 1) / 2;
        ctx.beginPath();
        ctx.arc(a.x, a.y, 4 + pulse * 7, 0, Math.PI * 2);
        ctx.strokeStyle = a.over ? `rgba(251,191,36,${0.5 + pulse * 0.4})` : `rgba(248,113,113,${0.5 + pulse * 0.4})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(a.x, a.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = a.over ? '#FBBF24' : '#F87171';
        ctx.fill();
      });
    };

    const drawClarity = (t: number) => {
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, 'rgba(15, 118, 110, 0.05)');
      grad.addColorStop(1, 'rgba(29, 78, 216, 0.16)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      drawGrid();

      const mid = h * 0.52;
      const center = (x: number) =>
        mid - h * 0.06 * Math.sin(x * 0.006 + t * 0.35) - h * 0.03 * Math.sin(x * 0.017 + 1.2);
      const half = (x: number) => h * (0.05 + 0.06 * (x / w));

      // P10–P90 band
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) ctx.lineTo(x, center(x) - half(x));
      for (let x = w; x >= 0; x -= 6) ctx.lineTo(x, center(x) + half(x));
      ctx.closePath();
      ctx.fillStyle = 'rgba(17, 168, 152, 0.14)';
      ctx.fill();

      // Band edges (hairlines)
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.35)';
      for (const sign of [-1, 1]) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 6) {
          const y = center(x) + sign * half(x);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // P50 forecast
      ctx.beginPath();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#2DD4BF';
      ctx.shadowColor = 'rgba(45,212,191,0.6)';
      ctx.shadowBlur = 12;
      for (let x = 0; x <= w; x += 4) {
        const y = center(x);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Actuals landing inside the band
      for (let x = 40; x < w; x += 64) {
        const y = center(x) + Math.sin(x * 1.37) * half(x) * 0.55;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#04060A';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, y, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = '#E2E8F0';
        ctx.fill();
      }

      // Signal packets flowing along P50
      for (let i = 0; i < 14; i++) {
        const x = ((t * 70 + i * (w / 14)) % (w + 40)) - 20;
        const y = center(x);
        const g = ctx.createRadialGradient(x, y, 0, x, y, 10);
        g.addColorStop(0, 'rgba(147,197,253,0.95)');
        g.addColorStop(1, 'rgba(147,197,253,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const draw = (t: number) => {
      if (!w || !h) return;
      const split = Math.max(0, Math.min(1, splitRef.current)) * w;
      ctx.clearRect(0, 0, w, h);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, split, h);
      ctx.clip();
      drawChaos(t);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(split, 0, w - split, h);
      ctx.clip();
      drawClarity(t);
      ctx.restore();
    };

    const loop = (now: number) => {
      draw((now - start) / 1000);
      if (visible) raf = requestAnimationFrame(loop);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const io = new IntersectionObserver(([entry]) => {
      const was = visible;
      visible = entry.isIntersecting;
      if (prefersReduced) {
        draw(4);
        return;
      }
      if (visible && !was) raf = requestAnimationFrame(loop);
    });
    io.observe(canvas);

    // Under reduced motion, redraw only when the divider moves.
    let lastSplit = -1;
    const staticWatch = () => {
      if (splitRef.current !== lastSplit) {
        lastSplit = splitRef.current;
        draw(4);
      }
      raf = requestAnimationFrame(staticWatch);
    };

    if (prefersReduced) raf = requestAnimationFrame(staticWatch);
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [prefersReduced, splitRef]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
