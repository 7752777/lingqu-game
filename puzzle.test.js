import assert from 'node:assert/strict';
import { test } from 'node:test';
import { levels } from './levels.js';
import { act, buildLevel, inspect, start } from './puzzle.js';

function solve(level) {
  const target = buildLevel({ ...level, turns: [], branchTurns: [] });
  let state = start(level);
  for (const [cell, tile] of target.tiles.entries()) {
    if (tile.kind === 'gate') state = act(level, state, cell);
    for (let i = 0; i < 4 && state.tiles[cell].mask !== tile.mask; i++) {
      state = act(level, state, cell);
    }
  }
  if (level.tide) {
    for (let i = 0; i < level.tide.period && !inspect(level, state).won; i++) {
      state = act(level, state, 'wait');
    }
  }
  return state;
}

for (const [index, level] of levels.entries()) {
  test(`第 ${index + 1} 卷有可达的三星解与连续航路`, () => {
    assert.equal(inspect(level, start(level)).won, false);
    const state = solve(level);
    const status = inspect(level, state);
    assert.equal(status.won, true);
    assert.equal(status.stars, 3);
    assert.equal(status.route[0], level.source);
    assert.equal(status.route.at(-1), level.destination);
    assert.equal(status.northReady, index >= 3);
    assert.equal(act(level, state, status.route[1]), state);
  });
}

test('南渠通水但北渠断流时，不能通关', () => {
  const level = levels[3];
  const solved = solve(level);
  const northCanal = level.north + level.width;
  solved.tiles[northCanal].mask = 10;
  const status = inspect(level, solved);
  assert.equal(status.southReady, true);
  assert.equal(status.northReady, false);
  assert.equal(status.won, false);
});

test('水候门只在高水时开启', () => {
  const level = levels[8];
  const solved = solve(level);
  const low = { ...solved, turn: 0 };
  assert.equal(inspect(level, low).southReady, false);
  assert.equal(inspect(level, low).high, false);
  assert.equal(inspect(level, act(level, low, 'wait')).won, false);
  assert.equal(inspect(level, act(level, act(level, low, 'wait'), 'wait')).won, true);
});

test('用完步数后不能继续动，重新开卷恢复', () => {
  const level = levels[6];
  let state = start(level);
  assert.equal(act(level, state, 'wait'), state);
  for (let i = 0; i < level.limit; i++) state = act(level, state, level.source + 1);
  assert.equal(inspect(level, state).lost, true);
  assert.equal(act(level, state, level.source + 1), state);
  assert.equal(start(level).turn, 0);
});
