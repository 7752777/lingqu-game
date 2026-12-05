import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isNewPiece, puzzlePieces } from './collection.js';

test('每卷首通只奖励一块拼图，旧版星级存档也可领取', () => {
  const best = { 2: 1, 10: 3, 11: 0, 13: 3 };
  assert.deepEqual(puzzlePieces(best, 12).flatMap((owned, index) => owned ? [index] : []), [2, 10]);
  assert.equal(isNewPiece(best, 11, 12), true);
  assert.equal(isNewPiece(best, 10, 12), false);
  assert.equal(isNewPiece(best, 13, 12), false);
  assert.ok(puzzlePieces(Array.from({ length: 12 }, () => 1), 12).every(Boolean));
});
