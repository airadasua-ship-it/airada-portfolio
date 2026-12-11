import React, { useEffect, useRef, useState } from 'react';
import { CHARACTER } from './characterMeta';

/**
 * Portrait that turns its head and eyes toward the cursor, driven by real video frames.
 *
 * Each frame of the source video was measured for head turn and eye direction
 * (CHARACTER.points, x = right, y = down, about -1..1). Frames keep their video order,
 * so neighbouring frames are neighbouring poses. Every animation frame we:
 *   1. ease the gaze toward the cursor direction (time-based, so it is smooth at any fps),
 *   2. find the closest measured frame,
 *   3. cross-fade it with the neighbouring video frame along the path,
 * which turns 24 fps source footage into continuous motion with no visible steps.
 */

const EASE_MS = 140; // gaze easing time constant
const RECENT_MS = 15000; // keep looking at the last cursor position this long

export const CharacterCanvas: React.FC<{ className?: string }> = ({ className = '' }) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<HTMLImageElement[]>([]);
  const loadedRef = useRef<boolean[]>([]);
  const [progress, setProgress] = useState(0);
  const [frontReady, setFrontReady] = useState(false);

  const pointerRef = useRef({ x: 0, y: 0, last: -1e9, inside: true });
  const gazeRef = useRef({ x: 0, y: 0 });

  // Load the front frame, then a coarse spread of poses, then fill in the rest.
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
    const order: number[] = [];
    const seen = new Set<number>([CHARACTER.front]);
    for (const step of [16, 8, 4, 2, 1]) {
      for (let i = 0; i < n; i += step) if (!seen.has(i)) (seen.add(i), order.push(i));
    }
    load(CHARACTER.front).then(async () => {
      if (cancelled) return;
      setFrontReady(true);
      for (let k = 0; k < order.length; k += 12) {
        if (cancelled) return;
        await Promise.all(order.slice(k, k + 12).map(load));
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const set = (x: number, y: number) => {
      pointerRef.current = { x, y, last: performance.now(), inside: true };
    };
    const onMove = (e: PointerEvent) => set(e.clientX, e.clientY);
    const onMouseMove = (e: MouseEvent) => set(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent) => {
      if (e.touches.length) set(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) pointerRef.current.inside = false;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    document.addEventListener('mouseout', onOut);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('pointerdown', onMove);
      window.removeEventListener('touchmove', onTouch);
      document.removeEventListener('mouseout', onOut);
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
    const seg = CHARACTER.seg;
    const loaded = loadedRef.current;
    let animId = 0;
    let visible = true;
    let lastT = performance.now();
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(wrap);

    const nearest = (x: number, y: number) => {
      let best = -1;
      let bestD = Infinity;
      for (let i = 0; i < pts.length; i++) {
        if (!loaded[i]) continue;
        const d = (pts[i][0] - x) ** 2 + (pts[i][1] - y) ** 2;
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      return best < 0 ? CHARACTER.front : best;
    };

    // fraction of the way from frame i toward its video neighbour j that the target lies
    const along = (i: number, j: number, x: number, y: number) => {
      if (j < 0 || j >= pts.length || !loaded[j] || seg[j] !== seg[i]) return -1;
      const ax = pts[j][0] - pts[i][0];
      const ay = pts[j][1] - pts[i][1];
      const len2 = ax * ax + ay * ay;
      if (len2 < 1e-6) return -1;
      return ((x - pts[i][0]) * ax + (y - pts[i][1]) * ay) / len2;
    };

    const render = (now: number) => {
      animId = requestAnimationFrame(render);
      const dt = Math.min(100, now - lastT);
      lastT = now;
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

      // cover the box with the face centred horizontally and at 40% height
      const IW = CHARACTER.width;
      const IH = CHARACTER.height;
      const scale = Math.max(W / IW, H / IH) * 1.04;
      const drawW = IW * scale;
      const drawH = IH * scale;
      let drawX = W / 2 - CHARACTER.eyes[0] * scale;
      drawX = Math.min(0, Math.max(W - drawW, drawX));
      let drawY = H * 0.4 - CHARACTER.eyes[1] * scale;
      drawY = Math.min(0, Math.max(H - drawH, drawY));
      const faceX = rect.left + drawX + CHARACTER.eyes[0] * scale;
      const faceY = rect.top + drawY + CHARACTER.eyes[1] * scale;

      // ---- where to look ----
      let tx = 0;
      let ty = 0;
      const p = pointerRef.current;
      const hasPointer = now - p.last < RECENT_MS && p.inside;
      if (hasPointer) {
        const dx = p.x - faceX;
        const dy = p.y - faceY;
        const dist = Math.hypot(dx, dy);
        const dead = Math.max(20, W * 0.05);
        const reach = Math.max(200, Math.min(window.innerWidth, window.innerHeight) * 0.32);
        const g = Math.min(1, Math.max(0, (dist - dead) / reach));
        if (dist > 0.001) {
          tx = (dx / dist) * g;
          ty = (dy / dist) * g;
        }
      } else if (!reduceMotion) {
        // nobody is pointing: a slow, natural look-around
        const t = now / 1000;
        const pause = (Math.sin(t * 0.23) + 1) / 2;
        tx = (Math.sin(t * 0.45) * 0.75 + Math.sin(t * 0.17) * 0.25) * pause;
        ty = Math.sin(t * 0.31 + 1.3) * 0.55 * pause;
      }

      const k = reduceMotion ? 1 : 1 - Math.exp(-dt / EASE_MS);
      gazeRef.current.x += (tx - gazeRef.current.x) * k;
      gazeRef.current.y += (ty - gazeRef.current.y) * k;
      const gx = gazeRef.current.x;
      const gy = gazeRef.current.y;

      // ---- pick + blend frames ----
      const i = nearest(gx, gy);
      const tPrev = along(i, i - 1, gx, gy);
      const tNext = along(i, i + 1, gx, gy);
      let j = -1;
      let a = 0;
      if (tNext > 0 && tNext >= tPrev) {
        j = i + 1;
        a = Math.min(0.5, tNext);
      } else if (tPrev > 0) {
        j = i - 1;
        a = Math.min(0.5, tPrev);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.globalAlpha = 1;
      ctx.fillStyle = CHARACTER.bg;
      ctx.fillRect(0, 0, W, H);
      const A = framesRef.current[i];
      if (A && A.naturalWidth) ctx.drawImage(A, drawX, drawY, drawW, drawH);
      const B = j >= 0 ? framesRef.current[j] : null;
      if (B && B.naturalWidth && a > 0.01) {
        ctx.globalAlpha = a;
        ctx.drawImage(B, drawX, drawY, drawW, drawH);
        ctx.globalAlpha = 1;
      }
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      io.disconnect();
    };
  }, [frontReady]);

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
