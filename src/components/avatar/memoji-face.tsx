'use client';
import { useEffect, useRef, useState } from 'react';
import type { MemojiExpression } from '@/lib/memoji-expressions';
import { faceExpressions, faceHeight, faceWidth, faceMeshes, faceTriangles, interpolateWeights, neutralWeights, weightedMesh, type Point } from '@/lib/memoji-morph';

const source = (expression: string) => `/images/avatar/${expression === 'neutral' ? 'memoji' : expression}.webp`;
type Props = { expression: MemojiExpression; resting: boolean; active: boolean; onReady: () => void };

export function MemojiFace({ expression, resting, active, onReady }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef({ expression, resting });
  const animator = useRef<((immediate: boolean) => void) | null>(null);
  const onReadyRef = useRef(onReady);
  const [ready, setReady] = useState(false);
  useEffect(() => { onReadyRef.current = onReady; }, [onReady]);
  useEffect(() => {
    state.current = { expression, resting };
    animator.current?.(resting);
  }, [expression, resting]);

  useEffect(() => {
    if (!active) return;
    let cancelled = false, frame = 0;
    Promise.all([...faceExpressions, 'blink'].map(async name => {
      const image = new Image(); image.src = source(name); await image.decode(); return [name, image] as const;
    })).then(entries => {
      if (cancelled || !canvas.current) return;
      const images = Object.fromEntries(entries);
      const ctx = canvas.current.getContext('2d');
      if (!ctx) return;
      // The full working surface is only 170 × 256 pixels, with no perpetual draw loop.
      const createSurface = () => { const c = document.createElement('canvas'); c.width = faceWidth; c.height = faceHeight; return c; };
      const warped = createSurface(), mixed = createSurface(), mask = createSurface();
      const warpCtx = warped.getContext('2d')!, mixCtx = mixed.getContext('2d')!, maskCtx = mask.getContext('2d')!;
      maskCtx.save(); maskCtx.translate(85, 172); maskCtx.scale(1, 1.05);
      const feather = maskCtx.createRadialGradient(0, 0, 65, 0, 0, 88);
      feather.addColorStop(0, '#fff'); feather.addColorStop(1, 'transparent');
      maskCtx.fillStyle = feather; maskCtx.fillRect(-90, -90, 180, 180); maskCtx.restore();
      let weights = { ...neutralWeights }, from = { ...weights }, target: MemojiExpression = 'neutral', start = 0, lastDraw = 0, duration = 760;
      let running = false;

      function triangle(image: HTMLImageElement, src: Point[], dest: Point[], ids: [number, number, number]) {
        const [s0, s1, s2] = ids.map(i => src[i]);
        const [d0, d1, d2] = ids.map(i => dest[i]);
        const sx1 = s1.x - s0.x, sy1 = s1.y - s0.y, sx2 = s2.x - s0.x, sy2 = s2.y - s0.y;
        const determinant = sx1 * sy2 - sx2 * sy1;
        const dx1 = d1.x - d0.x, dy1 = d1.y - d0.y, dx2 = d2.x - d0.x, dy2 = d2.y - d0.y;
        const a = (dx1 * sy2 - dx2 * sy1) / determinant, c = (dx2 * sx1 - dx1 * sx2) / determinant;
        const b = (dy1 * sy2 - dy2 * sy1) / determinant, d = (dy2 * sx1 - dy1 * sx2) / determinant;
        warpCtx.save();
        // Tiny overlap prevents antialiased seams between neighboring triangles.
        const center = { x: (d0.x + d1.x + d2.x) / 3, y: (d0.y + d1.y + d2.y) / 3 };
        warpCtx.beginPath();
        for (const [i, p] of [d0, d1, d2].entries()) {
          const len = Math.hypot(p.x - center.x, p.y - center.y);
          const x = p.x + (p.x - center.x) / len * .35, y = p.y + (p.y - center.y) / len * .35;
          if (!i) warpCtx.moveTo(x, y); else warpCtx.lineTo(x, y);
        }
        warpCtx.closePath(); warpCtx.clip();
        warpCtx.setTransform(a, b, c, d, d0.x - a * s0.x - c * s0.y, d0.y - b * s0.x - d * s0.y);
        warpCtx.drawImage(image, 0, 0, faceWidth, faceHeight); warpCtx.restore();
      }
      function paint() {
        const mesh = weightedMesh(weights);
        mixCtx.clearRect(0, 0, faceWidth, faceHeight);
        mixCtx.globalCompositeOperation = 'lighter';
        for (const name of faceExpressions) {
          if (weights[name] < .001) continue;
          warpCtx.clearRect(0, 0, faceWidth, faceHeight);
          for (const indices of faceTriangles) triangle(images[name], faceMeshes[name], mesh, indices);
          mixCtx.globalAlpha = weights[name]; mixCtx.drawImage(warped, 0, 0);
        }
        mixCtx.globalAlpha = 1; mixCtx.globalCompositeOperation = 'destination-in'; mixCtx.drawImage(mask, 0, 0);
        mixCtx.globalCompositeOperation = 'source-over';
        ctx!.clearRect(0, 0, faceWidth, faceHeight);
        // Keep the exact approved hair, ears and head silhouette throughout the morph.
        ctx!.drawImage(images.neutral, 0, 0, faceWidth, faceHeight); ctx!.drawImage(mixed, 0, 0);
      }
      function tick(now: number) {
        frame = 0;
        if (cancelled) return;
        const progress = Math.min(1, (now - start) / duration);
        weights = interpolateWeights(from, target, progress);
        if (now - lastDraw >= 1000 / 30 || progress === 1) { paint(); lastDraw = now; }
        if (progress < 1) frame = requestAnimationFrame(tick); else running = false;
      }
      animator.current = immediate => {
        const now = performance.now();
        // Interrupted transitions start from the current blended face, never a stale frame.
        if (running) weights = interpolateWeights(from, target, (now - start) / duration);
        cancelAnimationFrame(frame);
        from = { ...weights }; target = state.current.expression;
        duration = target === 'talk' ? 520 : 760;
        if (immediate) { weights = interpolateWeights(from, target, 1); running = false; paint(); return; }
        start = now; lastDraw = 0; running = true; frame = requestAnimationFrame(tick);
      };
      paint(); setReady(true); onReadyRef.current(); animator.current(true);
    }).catch(() => { /* Keep the same neutral face if loading or canvas is unavailable. */ });
    return () => { cancelled = true; cancelAnimationFrame(frame); animator.current = null; setReady(false); };
  }, [active]);

  return <>
    <img className="memoji-face memoji-base" src={source('neutral')} alt="" width="170" height="256" draggable="false" decoding="async" />
    <canvas ref={canvas} className="memoji-morph" width={faceWidth} height={faceHeight} data-ready={ready} aria-hidden="true" />
  </>;
}
