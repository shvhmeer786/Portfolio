'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

import { blinkGaps, memojiExpression, type MemojiMood, type MemojiExpression } from '@/lib/memoji-expressions';

const expressions: MemojiExpression[] = ['smile', 'curious', 'talk'];
const source = (expression: string) => `/images/avatar/${expression === 'neutral' ? 'memoji' : expression}.webp`;
type Props = { mood: MemojiMood; still: boolean; engaged: boolean; active: boolean };

/** The approved Memoji artwork, gently animated without a WebGL runtime. */
export function ShahmeerAvatar({ mood, still, engaged, active }: Props) {
  const host = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(true);
  const [prefersStill, setPrefersStill] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [blinking, setBlinking] = useState(false);
  const x = useMotionValue(0), y = useMotionValue(0);
  const rotateY = useSpring(x, { stiffness: 95, damping: 20 });
  const rotateX = useSpring(y, { stiffness: 95, damping: 20 });
  const resting = still || prefersStill || !active || !visible;
  const expression = memojiExpression(mood, elapsed, resting || !loaded);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPrefersStill(preference.matches);
    update(); preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!active || loaded) return;
    let cancelled = false;
    Promise.all(['smile', 'curious', 'talk', 'blink'].map(name => {
      const image = new Image(); image.src = source(name); return image.decode();
    })).then(() => { if (!cancelled) setLoaded(true); }).catch(() => { /* The approved neutral face remains usable if a frame cannot load. */ });
    return () => { cancelled = true; };
  }, [active, loaded]);

  useEffect(() => {
    setElapsed(0);
    if (resting || !loaded || (mood !== 'idle' && mood !== 'speaking')) return;
    const start = performance.now();
    let timer: ReturnType<typeof setTimeout>;
    function advance() {
      const time = performance.now() - start;
      setElapsed(time);
      const phase = time % 8000;
      const next = [2200, 4200, 6400, 8000].find(boundary => boundary > phase)!;
      timer = setTimeout(advance, mood === 'speaking' ? 420 : Math.max(16, next - phase + 1));
    }
    advance();
    return () => clearTimeout(timer);
  }, [mood, resting, loaded]);

  useEffect(() => {
    setBlinking(false);
    if (resting || !loaded) return;
    let gap = 0;
    let closeTimer: ReturnType<typeof setTimeout>, openTimer: ReturnType<typeof setTimeout>;
    function schedule() {
      closeTimer = setTimeout(() => {
        setBlinking(true);
        openTimer = setTimeout(() => { setBlinking(false); schedule(); }, 145);
      }, blinkGaps[gap++ % blinkGaps.length]);
    }
    schedule();
    return () => { clearTimeout(closeTimer); clearTimeout(openTimer); };
  }, [resting, loaded]);
  useEffect(() => {
    const visibility = () => setVisible(!document.hidden);
    visibility();
    document.addEventListener('visibilitychange', visibility);
    return () => document.removeEventListener('visibilitychange', visibility);
  }, []);
  useEffect(() => {
    if (resting) { x.set(0); y.set(0); return; }
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let frame = 0, pointerX = 0, pointerY = 0;
    const update = () => {
      frame = 0;
      const bounds = host.current?.getBoundingClientRect();
      if (!bounds) return;
      x.set(Math.max(-7, Math.min(7, (pointerX - bounds.left - bounds.width / 2) / 80)));
      y.set(Math.max(-5, Math.min(5, -(pointerY - bounds.top - bounds.height / 2) / 110)));
    };
    const look = (event: PointerEvent) => {
      pointerX = event.clientX; pointerY = event.clientY;
      if (!frame) frame = requestAnimationFrame(update);
    };
    const reset = () => { x.set(0); y.set(0); };
    document.addEventListener('pointermove', look, { passive: true });
    document.addEventListener('pointerleave', reset);
    return () => { cancelAnimationFrame(frame); document.removeEventListener('pointermove', look); document.removeEventListener('pointerleave', reset); reset(); };
  }, [resting, x, y]);
  return <span ref={host} className="memoji-avatar" aria-hidden="true" data-resting={resting} data-mood={mood} data-engaged={engaged} data-expression={expression} data-blinking={blinking && !resting}>
    <span className="memoji-float"><motion.span className="memoji-look" style={{ rotateX: resting ? 0 : rotateX, rotateY: resting ? 0 : rotateY }}>
      <span className="memoji-turn"><span className="memoji-reaction"><span className="memoji-frames">
        <img className="memoji-face memoji-base" src={source('neutral')} alt="" width="170" height="256" draggable="false" decoding="async" />
        {(loaded ? expressions : []).map(frame => <img key={frame} className="memoji-face memoji-frame" data-visible={expression === frame} src={source(frame)} alt="" width="172" height="256" draggable="false" decoding="async" />)}
        {loaded && <img className="memoji-face memoji-gaze" src={source(expression)} alt="" width="170" height="256" draggable="false" decoding="async" />}
        {loaded && <img className="memoji-face memoji-blink" src={source('blink')} alt="" width="172" height="256" draggable="false" decoding="async" />}
      </span></span></span>
    </motion.span></span>
  </span>;
}
