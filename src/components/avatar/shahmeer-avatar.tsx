'use client';
import { useEffect, useState } from 'react';
import { MemojiFace } from './memoji-face';

import { blinkGaps, memojiExpression, type MemojiMood } from '@/lib/memoji-expressions';

const source = (expression: string) => `/images/avatar/${expression === 'neutral' ? 'memoji' : expression}.webp`;
type Props = { mood: MemojiMood; still: boolean; engaged: boolean; active: boolean };

/** The approved Memoji artwork, gently animated without a WebGL runtime. */
export function ShahmeerAvatar({ mood, still, engaged, active }: Props) {
  const [visible, setVisible] = useState(true);
  const [prefersStill, setPrefersStill] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [blinking, setBlinking] = useState(false);
  const resting = still || prefersStill || !active || !visible;
  const expression = memojiExpression(mood, elapsed, resting || !loaded);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPrefersStill(preference.matches);
    update(); preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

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
      timer = setTimeout(advance, mood === 'speaking' ? 1100 : Math.max(16, next - phase + 1));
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
  return <span className="memoji-avatar" aria-hidden="true" data-resting={resting} data-mood={mood} data-engaged={engaged} data-expression={expression} data-blinking={blinking && !resting}>
    <span className="memoji-float"><span className="memoji-frames">
      <MemojiFace expression={expression} resting={resting} active={active} onReady={() => setLoaded(true)} />
      {loaded && <img className="memoji-face memoji-blink" src={source('blink')} alt="" width="170" height="256" draggable="false" decoding="async" />}
    </span></span>
  </span>;
}
