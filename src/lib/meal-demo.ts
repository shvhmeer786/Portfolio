// BigBack's public demo uses a binary insertion followed by a tier midpoint score.
export const tiers = [
  { name: 'Loved it', low: 80, high: 100 },
  { name: 'Good', low: 60, high: 79 },
  { name: 'Mid', low: 40, high: 59 },
  { name: 'Nah', low: 0, high: 39 },
];

export function rankMeal(choices: boolean[]) {
  let low = 0, high = 3;
  for (const better of choices) {
    const mid = Math.floor((low + high) / 2);
    if (better) high = mid;
    else low = mid + 1;
  }
  return Math.floor((low + high) / 2);
}

export function mealScore(tier: typeof tiers[number], position: number) {
  return (Math.round(tier.high - (tier.high - tier.low) * (position + .5) / 4) / 10).toFixed(1);
}
