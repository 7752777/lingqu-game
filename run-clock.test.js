import assert from 'node:assert/strict';
import { test } from 'node:test';
import { elapsedWithSession, restoreElapsed, shouldCheckpoint } from './run-clock.js';

test('未记录用时的旧存档可继续，但途中不能成为计时成绩', () => {
  const legacy = { board: { turn: 1 } };
  const elapsed = elapsedWithSession(restoreElapsed(legacy), 5000, 1000);
  assert.equal(elapsed, null);
  const resaved = JSON.parse(JSON.stringify({ ...legacy, elapsed }));
  assert.equal(elapsedWithSession(restoreElapsed(resaved), 8000, 2000), null);
  assert.equal(elapsedWithSession(restoreElapsed({ elapsed: 0 }), 5000, 1000), 4000);
});

test('撤销至零步后离开棋盘仍保存累计用时', () => {
  const run = { state: { turn: 0 } };
  assert.equal(shouldCheckpoint(run), false);
  run.hasPlayed = true;
  assert.equal(shouldCheckpoint(run), true);
  const saved = { elapsed: elapsedWithSession(2000, 7000, 1000) };
  assert.equal(elapsedWithSession(restoreElapsed(saved), 3500, 1000), 10500);
  run.won = true;
  assert.equal(shouldCheckpoint(run), false);
});
