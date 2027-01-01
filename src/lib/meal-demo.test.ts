import { existsSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { mealScore, rankMeal, tiers } from './meal-demo';
import { studies, work } from '../content/work-studies';
import { batch, classify, messages, records, retrieve } from './work-examples';

test('every portfolio item has a distinct preview and story', () => {
  assert.deepEqual(work.map(w=>w.slug).sort(),Object.keys(studies).sort());
  assert.ok(existsSync('public/logos/orena.svg'));
  assert.ok(existsSync('public/images/demos/bigback-opening.mp4'));
});

test('the inbox tags the sample text and accepts edits', () => {
  assert.deepEqual(messages.map(m=>classify(m.text).intent), ['Payment request','Credential request','Scheduling']);
  assert.equal(classify('A new password').match,'password');
  assert.equal(classify('').match,'');
});

test('the archive ranks relevant passages and handles empty queries', () => {
  assert.equal(retrieve('recover backup')[0].title,'Restoring a backup');
  assert.equal(retrieve('Who grants account access?')[0].title,'Account access');
  assert.equal(retrieve('How long are logs stored?')[0].title,'Log retention');
  assert.equal(retrieve('Why is the service slow?')[0].title,'Service health');
  assert.deepEqual(retrieve(''),[]);
});

test('both flagged records exceed the band and each batch reconciles', () => {
  assert.deepEqual(records.flatMap((r,i)=>Math.abs(r.value-r.expected)>12?[i+1]:[]),[25,59]);
  assert.deepEqual(batch([false,false,false]),{rows:0,rejects:0,written:0});
  assert.deepEqual(batch([true,false,false]),{rows:18420,rejects:12,written:18408});
  const total=batch([true,true,true]);
  assert.equal(total.written+total.rejects,total.rows);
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
