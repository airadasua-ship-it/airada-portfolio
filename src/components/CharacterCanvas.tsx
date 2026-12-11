import React, { useEffect, useRef, useState } from 'react';
import { sound } from '../utils/audio';
import { CHARACTER } from './characterMeta';

/**
 * Portrait whose head and eyes follow the cursor, driven by real video frames.
 *
 * Every frame of the source video was measured (head turn + where the eyes point)
 * and stored in CHARACTER.points as an (x, y) direction: x = right, y = down, about -1..1.
 * At runtime the cursor direction is smoothed, then the frame whose measured
 * direction is closest is shown. Moving the cursor across the face passes through
 * the centre frames, so the motion stays natural instead of spinning around.
 */

export interface TelemetryData {
  angleDeg: number;
  compassDir: string;
  isDeadzone: boolean;
  frameIndex: number;
  fps: number;
  cursorX: number;
  cursorY: number;
  isOverriding: boolean;
}

interface CharacterCanvasProps {
  onTelemetryUpdate?: (data: TelemetryData) => void;
  manualOverrideAngle?: number | null;
  autoPatrol?: boolean;
}

const BG_COLOR = CHARACTER.bg;
const SMOOTH = 0.11; // easing of the gaze per frame (lower = calmer, more natural)
const HYSTERESIS = 0.035; // stops flicker between two near-equal frames
const COMPASS_NAMES = ['RIGHT', 'DOWN-RIGHT', 'DOWN', 'DOWN-LEFT', 'LEFT', 'UP-LEFT', 'UP', 'UP-RIGHT'];

export const CharacterCanvas: React.FC<CharacterCanvasProps> = ({
  onTelemetryUpdate,
  manualOverrideAngle = null,
  autoPatrol = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<HTMLImageElement[]>([]);
  const loadedRef = useRef<boolean[]>([]);
  const [frontReady, setFrontReady] = useState(false);

  const pointerRef = useRef({ x: 0, y: 0, active: false, last: 0 });
  const gazeRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef<number>(CHARACTER.front);
  const lastReportRef = useRef({ t: 0, dead: false });

  // Load the front-facing frame first so something shows immediately, then the rest.
  useEffect(() => {
    const n = CHARACTER.count;
    framesRef.current = new Array(n);
    loadedRef.current = new Array(n).fill(false);
    const load = (i: number) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          loadedRef.current[i] = true;
          resolve();
        };
        img.onerror = () => resolve();
        img.src = `${CHARACTER.dir}/${i}.webp`;
        framesRef.current[i] = img;
      });
    let cancelled = false;
    load(CHARACTER.front).then(async () => {
      if (cancelled) return;
      setFrontReady(true);
      const rest = Array.from({ length: n }, (_, i) => i).filter((i) => i !== CHARACTER.front);
      for (let k = 0; k < rest.length; k += 8) {
        if (cancelled) return;
        await Promise.all(rest.slice(k, k + 8).map(load));
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Pointer tracking (mouse + touch)
  useEffect(() => {
    const set = (x: number, y: number) => {
      pointerRef.current = { x, y, active: true, last: performance.now() };
    };
    const onMove = (e: MouseEvent) => set(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent) => {
      if (e.touches.length) set(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onLeave = () => {
      pointerRef.current.active = false;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('touchstart', onTouch, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('touchend', onLeave, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('touchend', onLeave);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  useEffect(() => {
    if (!frontReady) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { alpha: false });
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const pts = CHARACTER.points;
    let patrol = 0;
    let animId = 0;

    const pickFrame = (x: number, y: number) => {
      const cur = currentRef.current;
      const dist = (i: number) => {
        const dx = pts[i][0] - x;
        const dy = pts[i][1] - y;
        return dx * dx + dy * dy;
      };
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
      if (best !== cur && loadedRef.current[cur]) {
        const dc = Math.sqrt(dist(cur));
        if (dc - Math.sqrt(bestD) < HYSTERESIS) return cur;
      }
      return best;
    };

    const render = (now: number) => {
      const W = window.innerWidth;
      const H = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const tw = Math.round(W * dpr);
      const th = Math.round(H * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }

      // Layout: on wide screens the portrait sits right of the intro card, anchored to the
      // bottom edge; on narrow screens it covers the screen with the face centred.
      const IW = CHARACTER.width;
      const IH = CHARACTER.height;
      const wide = W / H >= 1.15 && W >= 900;
      let scale: number;
      let drawX: number;
      let drawY: number;
      if (wide) {
        scale = (H * 0.9) / IH;
        drawX = W * 0.62 - CHARACTER.eyes[0] * scale;
        drawY = H - IH * scale;
      } else {
        scale = Math.max(W / IW, H / IH);
        drawX = W / IW < H / IH ? W / 2 - CHARACTER.eyes[0] * scale : (W - IW * scale) / 2;
        drawY = (H - IH * scale) / 2;
      }
      const drawW = IW * scale;
      const drawH = IH * scale;
      const faceX = drawX + CHARACTER.eyes[0] * scale;
      const faceY = drawY + CHARACTER.eyes[1] * scale;

      // ---- target direction ----
      let tx = 0;
      let ty = 0;
      let isDead = false;
      const p = pointerRef.current;
      const idle = now - p.last > 5000; // after 5s without movement, look back at the visitor
      if (autoPatrol) {
        patrol += 0.015;
        tx = Math.cos(patrol);
        ty = Math.sin(patrol);
      } else if (manualOverrideAngle !== null) {
        const a = (manualOverrideAngle * Math.PI) / 180;
        tx = Math.cos(a);
        ty = Math.sin(a);
      } else if (p.active && !idle) {
        const dx = p.x - faceX;
        const dy = p.y - faceY;
        const dist = Math.hypot(dx, dy);
        const dead = 40 * scale;
        const reach = Math.min(W, H) * 0.32;
        isDead = dist < dead * 1.6;
        const g = Math.min(1, Math.max(0, (dist - dead) / reach));
        if (dist > 0.001) {
          tx = (dx / dist) * g;
          ty = (dy / dist) * g;
        }
      }

      const k = reduceMotion ? 1 : SMOOTH;
      gazeRef.current.x += (tx - gazeRef.current.x) * k;
      gazeRef.current.y += (ty - gazeRef.current.y) * k;
      const gx = gazeRef.current.x;
      const gy = gazeRef.current.y;

      const idx = pickFrame(gx, gy);
      currentRef.current = idx;
      const img = framesRef.current[idx];

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = BG_COLOR;
      ctx.fillRect(0, 0, W, H);
      if (img && img.complete && img.naturalWidth) ctx.drawImage(img, drawX, drawY, drawW, drawH);
      // feather the frame edges into the background so the video border never shows
      const fe = 48;
      const edge = (x0: number, y0: number, x1: number, y1: number, rx: number, ry: number, rw: number, rh: number) => {
        const gr = ctx.createLinearGradient(x0, y0, x1, y1);
        gr.addColorStop(0, BG_COLOR);
        gr.addColorStop(1, BG_COLOR + '00');
        ctx.fillStyle = gr;
        ctx.fillRect(rx, ry, rw, rh);
      };
      edge(drawX, 0, drawX + fe, 0, drawX - 1, drawY, fe + 1, drawH);
      edge(drawX + drawW, 0, drawX + drawW - fe, 0, drawX + drawW - fe, drawY, fe + 1, drawH);
      if (drawY > 0) edge(0, drawY, 0, drawY + fe, drawX, drawY - 1, drawW, fe + 1);
      ctx.setTransform(1, 0, 0, 1, 0, 0);

      if (onTelemetryUpdate) {
        const last = lastReportRef.current;
        if (isDead !== last.dead || now - last.t > 600) {
          if (isDead && !last.dead) sound.playEyeContact();
          last.dead = isDead;
          last.t = now;
          const deg = Math.round(((Math.atan2(gy, gx) * 180) / Math.PI + 360) % 360);
          onTelemetryUpdate({
            angleDeg: deg,
            compassDir: COMPASS_NAMES[Math.round(deg / 45) % 8],
            isDeadzone: isDead,
            frameIndex: idx,
            fps: 60,
            cursorX: p.x,
            cursorY: p.y,
            isOverriding: manualOverrideAngle !== null || autoPatrol,
          });
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [frontReady, manualOverrideAngle, autoPatrol, onTelemetryUpdate]);

  return (
    <div style={{ zIndex: 2 }} className="absolute inset-0 h-full w-full select-none overflow-hidden pointer-events-none">
      {!frontReady && (
        <div className="absolute inset-0 z-50 flex items-center justify-center" style={{ background: BG_COLOR }}>
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-white/30 border-t-white" />
        </div>
      )}
      <canvas
        ref={canvasRef}
        aria-label="Portrait of Airada whose head and eyes follow your cursor"
        role="img"
        className="block h-full w-full"
        style={{ background: BG_COLOR, touchAction: 'manipulation' }}
      />
    </div>
  );
};
