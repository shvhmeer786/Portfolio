import { existsSync } from 'node:fs';
import test from 'node:test';
import sharp from 'sharp';
import assert from 'node:assert/strict';
import { mealScore, rankMeal, tiers } from './meal-demo';
import { studies, work } from '../content/work-studies';
import { createOrenaMotion } from './orena-motion';
import { scenes } from './work-art';

test('every portfolio item has a distinct preview and story', () => {
  assert.deepEqual(work.map(w=>w.slug).sort(),Object.keys(studies).sort());
  const animations = { ...scenes, orena: createOrenaMotion };
  assert.ok(existsSync('public/logos/orena.svg'));
  assert.deepEqual(Object.keys(animations).sort(),Object.keys(studies).filter(slug=>slug!=='bigback').sort());
  assert.equal(new Set(Object.values(animations)).size, work.length-1);
  assert.ok(existsSync('public/images/demos/bigback-opening.mp4'));
});

test('each internship has an infinite loop and a matching reduced-motion still', async () => {
  for (const slug of Object.keys(scenes)) {
    const base = 'public/images/studies/' + slug;
    const gif = await sharp(base + '.gif', { animated: true }).metadata();
    const still = await sharp(base + '.jpg').metadata();
    assert.equal(gif.loop, 0, slug);
    assert.ok((gif.pages ?? 0) > 1, slug);
    assert.deepEqual([gif.width, gif.pageHeight], [still.width, still.height], slug);
  }
  assert.ok(existsSync('public/images/studies/tablet.webp'));
});

test('comparisons start with the middle meal and find all four insertion positions', () => {
  assert.equal(rankMeal([]),1);
  assert.equal(rankMeal([true]),0);
  assert.equal(rankMeal([false]),2);
  assert.deepEqual([[true,true],[true,false],[false,true],[false,false]].map(rankMeal),[0,1,2,3]);
});

test('BigBack sample scores match the public example and stay in each band', () => {
  assert.deepEqual([0,1,2,3].map(i=>mealScore(tiers[0],i)),['9.8','9.3','8.8','8.3']);
  for (const tier of tiers) {
    const scores = [0,1,2,3].map(i=>Number(mealScore(tier,i)));
    assert.ok(scores[0]<=tier.high/10 && scores[3]>=tier.low/10);
    assert.deepEqual(scores,[...scores].sort((a,b)=>b-a));
  }
});
