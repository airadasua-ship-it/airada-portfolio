import React, { useEffect, useRef, useState } from 'react';
import { CHARACTER } from './characterMeta';

/**
 * Portrait that turns its head and eyes toward the cursor, driven by real video frames.
 *
 * Each frame of an AI-generated video (Google Flow) was measured for head turn and eye
 * direction and stored in CHARACTER.points. The canvas fills its parent box; the cursor
 * direction is measured from the face's position on screen, smoothed, and the frame with
 * the closest measured direction is drawn. With no pointer input for a few seconds the
 * portrait slowly looks around on its own, so phones and idle visitors still see it move.
 */

interface CharacterCanvasProps {
  className?: string;
  onStateChange?: (state: 'following' | 'idle' | 'eye-contact') => void;
}

const SMOOTH = 0.12;
const HYSTERESIS = 0.03;
const IDLE_MS = 3500;

export const CharacterCanvas: React.FC<CharacterCanvasProps> = ({ className = '', onStateChange }) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<HTMLImageElement[]>([]);
  const loadedRef = useRef<boolean[]>([]);
  const [progress, setProgress] = useState(0);
  const [frontReady, setFrontReady] = useState(false);

  const pointerRef = useRef({ x: 0, y: 0, last: -1e9 });
  const gazeRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef<number>(CHARACTER.front);
  const stateRef = useRef<string>('');

  // Load the front frame first, then the rest in small batches.
  useEffect(() => {
    const n = CHARACTER.count;
    framesRef.current = new Array(n);
    loadedRef.current = new Array(n).fill(false);
    let done = 0;
    let cancelled = false;
    const load = (i: number) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          loadedRef.current[i] = true;
          done++;
          if (!cancelled) setProgress(done / n);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = `${CHARACTER.dir}/${i}.webp`;
        framesRef.current[i] = img;
      });
    load(CHARACTER.front).then(async () => {
      if (cancelled) return;
      setFrontReady(true);
      const rest = Array.from({ length: n }, (_, i) => i).filter((i) => i !== CHARACTER.front);
      for (let k = 0; k < rest.length; k += 10) {
        if (cancelled) return;
        await Promise.all(rest.slice(k, k + 10).map(load));
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const set = (x: number, y: number) => {
      pointerRef.current = { x, y, last: performance.now() };
    };
    const onMove = (e: PointerEvent) => set(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent) => {
      if (e.touches.length) set(e.touches[0].clientX, e.touches[0].clientY);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
      window.removeEventListener('touchmove', onTouch);
    };
  }, []);

  useEffect(() => {
    if (!frontReady) return;
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    const ctx = canvas?.getContext('2d', { alpha: false });
    if (!canvas || !wrap || !ctx) return;

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const pts = CHARACTER.points;
    let animId = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(wrap);

    const pick = (x: number, y: number) => {
      const cur = currentRef.current;
      const dist = (i: number) => (pts[i][0] - x) ** 2 + (pts[i][1] - y) ** 2;
      let best = cur;
      let bestD = loadedRef.current[cur] ? dist(cur) : Infinity;
      for (let i = 0; i < pts.length; i++) {
        if (!loadedRef.current[i]) continue;
        const d = dist(i);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      if (best !== cur && loadedRef.current[cur] && Math.sqrt(dist(cur)) - Math.sqrt(bestD) < HYSTERESIS) return cur;
      return best;
    };

    const report = (s: 'following' | 'idle' | 'eye-contact') => {
      if (stateRef.current !== s) {
        stateRef.current = s;
        onStateChange?.(s);
      }
    };

    const render = (now: number) => {
      animId = requestAnimationFrame(render);
      if (!visible) return;
      const rect = wrap.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const tw = Math.round(W * dpr);
      const th = Math.round(H * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }

      // cover the box, keeping the face horizontally centred and in the upper part
      const IW = CHARACTER.width;
      const IH = CHARACTER.height;
      const scale = Math.max(W / IW, H / IH) * 1.06;
      const drawW = IW * scale;
      const drawH = IH * scale;
      const drawX = W / 2 - CHARACTER.eyes[0] * scale;
      let drawY = H * 0.4 - CHARACTER.eyes[1] * scale;
      drawY = Math.min(0, Math.max(H - drawH, drawY));

      const faceX = rect.left + drawX + CHARACTER.eyes[0] * scale;
      const faceY = rect.top + drawY + CHARACTER.eyes[1] * scale;

      let tx = 0;
      let ty = 0;
      const p = pointerRef.current;
      if (now - p.last < IDLE_MS) {
        const dx = p.x - faceX;
        const dy = p.y - faceY;
        const dist = Math.hypot(dx, dy);
        const dead = Math.max(24, W * 0.06);
        const reach = Math.max(220, Math.min(window.innerWidth, window.innerHeight) * 0.34);
        const g = Math.min(1, Math.max(0, (dist - dead) / reach));
        if (dist > 0.001) {
          tx = (dx / dist) * g;
          ty = (dy / dist) * g;
        }
        report(dist < dead * 1.5 ? 'eye-contact' : 'following');
      } else if (!reduceMotion) {
        // idle: slow, natural look-around that drifts back to the camera now and then
        const t = now / 1000;
        const a = Math.sin(t * 0.45) * 0.75 + Math.sin(t * 0.17) * 0.25;
        const b = Math.sin(t * 0.31 + 1.3) * 0.55;
        const pause = (Math.sin(t * 0.23) + 1) / 2;
        tx = a * pause;
        ty = b * pause;
        report('idle');
      }

      const k = reduceMotion ? 1 : SMOOTH;
      gazeRef.current.x += (tx - gazeRef.current.x) * k;
      gazeRef.current.y += (ty - gazeRef.current.y) * k;

      const idx = pick(gazeRef.current.x, gazeRef.current.y);
      currentRef.current = idx;
      const img = framesRef.current[idx];

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = CHARACTER.bg;
      ctx.fillRect(0, 0, W, H);
      if (img && img.complete && img.naturalWidth) ctx.drawImage(img, drawX, drawY, drawW, drawH);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      io.disconnect();
    };
  }, [frontReady, onStateChange]);

  return (
    <div ref={wrapRef} className={`relative h-full w-full overflow-hidden ${className}`} style={{ background: CHARACTER.bg }}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Portrait of Airada whose head and eyes follow your cursor"
        className="block h-full w-full"
      />
      {progress < 1 && (
        <div className="absolute bottom-0 left-0 h-0.5 bg-[#16181d]/40 transition-all" style={{ width: `${progress * 100}%` }} />
      )}
    </div>
  );
};
