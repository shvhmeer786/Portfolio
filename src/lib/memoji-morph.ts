import type { MemojiExpression } from './memoji-expressions';

export type Point = { x: number; y: number };
export type FaceWeights = Record<MemojiExpression, number>;
export const faceExpressions: MemojiExpression[] = ['neutral', 'smile', 'curious', 'talk'];
export const neutralWeights: FaceWeights = { neutral: 1, smile: 0, curious: 0, talk: 0 };
export const faceWidth = 170, faceHeight = 256;
const columns = [0, 27, 49, 70, 85, 100, 121, 143, 170];
const rows = [0, 85, 110, 125, 140, 154, 166, 180, 191, 199, 211, 225, 256];

/** Corresponding landmarks register brows, pupils and lips before blending textures.
 * Interpolating this mesh moves the features instead of dissolving two misaligned faces. */
export function faceMesh(expression: MemojiExpression): Point[] {
  return rows.flatMap((y, row) => columns.map((x, column) => {
    let dx = 0, dy = 0;
    const eye = column >= 1 && column <= 3 || column >= 5 && column <= 7;
    const left = column <= 3;
    if (eye && row >= 3 && row <= 6) {
      if (expression === 'smile') {
        dy = row === 3 ? -3 : row === 4 ? 3 : row === 5 ? -3 : -7;
      } else if (expression === 'curious') {
        dy = row === 3 ? left ? -7 : 1 : row === 4 ? -3 : row === 5 ? -3 : -2;
        if (column === 2 || column === 6) dx = row >= 4 ? -5 : 0;
      } else if (expression === 'talk') {
        dy = row === 3 ? -8 : row === 4 ? -2 : row === 5 ? -1 : 1;
      }
    }
    if (column >= 2 && column <= 6 && row >= 8 && row <= 10) {
      if (expression === 'smile') {
        dy = row === 8 ? -3 : row === 9 ? 1 : 2;
        if (column === 2) dx = -2;
        if (column === 6) dx = 2;
      } else if (expression === 'talk') {
        dy = row === 8 ? 0 : row === 9 ? 2 : 5;
      }
    }
    return { x: x + dx, y: y + dy };
  }));
}
export const faceMeshes = Object.fromEntries(faceExpressions.map(e => [e, faceMesh(e)])) as Record<MemojiExpression, Point[]>;
export const faceTriangles: [number, number, number][] = [];
for (let row = 0; row < rows.length - 1; row++) {
  for (let col = 0; col < columns.length - 1; col++) {
    const a = row * columns.length + col, b = a + 1, c = a + columns.length, d = c + 1;
    faceTriangles.push([a, b, c], [b, d, c]);
  }
}
export function interpolateWeights(from: FaceWeights, target: MemojiExpression, progress: number): FaceWeights {
  const p = Math.min(1, Math.max(0, progress));
  const eased = p * p * (3 - 2 * p);
  return Object.fromEntries(faceExpressions.map(e => [e, from[e] * (1 - eased) + (e === target ? eased : 0)])) as FaceWeights;
}
export function weightedMesh(weights: FaceWeights): Point[] {
  return faceMeshes.neutral.map((_, i) => faceExpressions.reduce((p, e) => ({ x: p.x + faceMeshes[e][i].x * weights[e], y: p.y + faceMeshes[e][i].y * weights[e] }), { x: 0, y: 0 }));
}
