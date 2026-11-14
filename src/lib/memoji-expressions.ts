export type MemojiMood = 'idle' | 'wave' | 'curious' | 'thinking' | 'listening' | 'speaking';
export type MemojiExpression = 'neutral' | 'smile' | 'curious' | 'talk';

export function memojiExpression(mood: MemojiMood, elapsed: number, resting: boolean): MemojiExpression {
  if (resting) return 'neutral';
  if (mood === 'wave') return 'smile';
  if (mood === 'curious' || mood === 'thinking' || mood === 'listening') return 'curious';
  if (mood === 'speaking') return Math.floor(Math.max(0, elapsed) / 1100) % 2 === 0 ? 'talk' : 'smile';
  const phase = Math.max(0, elapsed) % 8000;
  if (phase >= 2200 && phase < 4200) return 'curious';
  if (phase >= 4200 && phase < 6400) return 'smile';
  return 'neutral';
}

// Varied but deterministic blink gaps avoid a mechanical metronome.
export const blinkGaps = [3800, 5200, 4100, 6400, 4600] as const;
