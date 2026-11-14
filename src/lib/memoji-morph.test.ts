import test from 'node:test';
import assert from 'node:assert/strict';
import { faceExpressions, faceMeshes, faceTriangles, interpolateWeights, neutralWeights, weightedMesh } from './memoji-morph';

test('expression morphs have exact endpoints and normalized intermediate blends', () => {
  for (const target of faceExpressions) {
    assert.deepEqual(interpolateWeights(neutralWeights, target, 0), neutralWeights);
    assert.equal(interpolateWeights(neutralWeights, target, 1)[target], 1);
    for (const progress of [0, .1, .5, .9, 1]) {
      const weights = interpolateWeights(neutralWeights, target, progress);
      assert.ok(Math.abs(Object.values(weights).reduce((a,b) => a+b, 0) - 1) < 1e-10);
      assert.ok(Object.values(weights).every(weight => weight >= 0 && weight <= 1));
    }
  }
});
test('interrupting an expression starts from the currently blended face without a snap', () => {
  const halfway = interpolateWeights(neutralWeights, 'smile', .45);
  assert.deepEqual(interpolateWeights(halfway, 'curious', 0), halfway);
  assert.equal(interpolateWeights(halfway, 'curious', 1).curious, 1);
});
test('all expression meshes and their transitions keep triangles unfolded', () => {
  for (const from of faceExpressions) for (const to of faceExpressions) {
    const start = interpolateWeights(neutralWeights, from, 1);
    for (const progress of [0, .25, .5, .75, 1]) {
      const mesh = weightedMesh(interpolateWeights(start, to, progress));
      for (const [a,b,c] of faceTriangles) {
        const determinant = (mesh[b].x-mesh[a].x)*(mesh[c].y-mesh[a].y)-(mesh[c].x-mesh[a].x)*(mesh[b].y-mesh[a].y);
        assert.ok(determinant > 0, `${from} to ${to} folded triangle at ${progress}`);
      }
    }
  }
  assert.deepEqual(weightedMesh(neutralWeights), faceMeshes.neutral);
});
