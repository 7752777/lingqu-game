import assert from 'node:assert/strict';
import { test } from 'node:test';
import { folioArt, folioName } from './landscape.js';
import { waterSegments } from './water-light.js';

test('十二卷的底稿各自独立且可重复生成', () => {
  const indices = Array.from({ length: 12 }, (_, i) => i);
  const illustrations = indices.map(folioArt);
  assert.equal(new Set(illustrations).size, 12);
  assert.equal(new Set(indices.map(folioName)).size, 12);
  assert.equal(illustrations[0], folioArt(0));
  assert.match(decodeURIComponent(illustrations[0]), /<svg.*<feTurbulence/s);
});

test('流光只沿已通的渠口，迎水段由边向中心', () => {
  const segments = waterSegments(new Map([[0, 2], [1, 12], [2, 0]]), new Map([[1, 8]]), 3);
  assert.deepEqual(segments.map(({ from, to }) => [from, to]), [
    [[.5, .5], [1, .5]], [[1.5, .5], [1.5, 1]], [[1, .5], [1.5, .5]],
  ]);
});
