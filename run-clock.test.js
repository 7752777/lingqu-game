import assert from 'node:assert/strict';
import { test } from 'node:test';
import { elapsedWithSession, restoreElapsed } from './run-clock.js';

test('未记录用时的旧存档可继续，但途中不能成为计时成绩', () => {
  const legacy = { board: { turn: 1 } };
  const elapsed = elapsedWithSession(restoreElapsed(legacy), 5000, 1000);
  assert.equal(elapsed, null);
  const resaved = JSON.parse(JSON.stringify({ ...legacy, elapsed }));
  assert.equal(elapsedWithSession(restoreElapsed(resaved), 8000, 2000), null);
  assert.equal(elapsedWithSession(restoreElapsed({ elapsed: 0 }), 5000, 1000), 4000);
});
