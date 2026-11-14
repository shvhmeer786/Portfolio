'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

type Mood = 'idle' | 'wave' | 'curious' | 'thinking' | 'listening' | 'speaking';
type Props = { mood: Mood; still: boolean; engaged: boolean; active: boolean };

/** The approved Memoji artwork, gently animated without a WebGL runtime. */
export function ShahmeerAvatar({ mood, still, engaged, active }: Props) {
  const host = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(true);
  const x = useMotionValue(0), y = useMotionValue(0);
  const rotateY = useSpring(x, { stiffness: 95, damping: 20 });
  const rotateX = useSpring(y, { stiffness: 95, damping: 20 });
  const resting = still || !active || !visible;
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
  return <span ref={host} className="memoji-avatar" aria-hidden="true" data-resting={resting} data-mood={mood} data-engaged={engaged}>
    <span className="memoji-float"><motion.span className="memoji-look" style={{ rotateX: resting ? 0 : rotateX, rotateY: resting ? 0 : rotateY }}>
      <img className="memoji-face" src="/images/avatar/memoji.webp" alt="" width="171" height="256" draggable="false" decoding="async" />
    </motion.span></span>
  </span>;
}
