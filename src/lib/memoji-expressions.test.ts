import test from 'node:test';
import assert from 'node:assert/strict';
import { memojiExpression, type MemojiMood } from './memoji-expressions';

test('chat states override the idle expression cycle', () => {
  for (const time of [0, 6000, 13000, 21000]) {
    assert.equal(memojiExpression('thinking', time, false), 'curious');
    assert.equal(memojiExpression('listening', time, false), 'curious');
    assert.equal(memojiExpression('wave', time, false), 'smile');
  }
  assert.equal(memojiExpression('speaking', 0, false), 'talk');
  assert.equal(memojiExpression('speaking', 1100, false), 'smile');
  assert.equal(memojiExpression('speaking', 2200, false), 'talk');
});

test('idle expressions flow through curiosity and a smile, then return to neutral', () => {
  assert.equal(memojiExpression('idle', 0, false), 'neutral');
  assert.equal(memojiExpression('idle', 2200, false), 'curious');
  assert.equal(memojiExpression('idle', 4200, false), 'smile');
  assert.equal(memojiExpression('idle', 5000, false), 'smile');
  assert.equal(memojiExpression('idle', 6400, false), 'neutral');
  assert.equal(memojiExpression('idle', 8000, false), 'neutral');
});

test('pause, hidden tabs, and reduced motion always use a static neutral face', () => {
  for (const mood of ['idle', 'wave', 'curious', 'thinking', 'listening', 'speaking'] as MemojiMood[]) {
    assert.equal(memojiExpression(mood, 13000, true), 'neutral');
  }
});
