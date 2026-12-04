import assert from 'node:assert/strict';
import { test } from 'node:test';
import { levels } from './levels.js';
import { act, buildLevel, highWater, inspect, packBoard, restoreBoard, rotate, start, tileKinds } from './puzzle.js';

function solve(level, delay = 0) {
  const target = buildLevel({ ...level, turns: [], branchTurns: [] });
  let state = start(level);
  const straight = level.tiles.findIndex(({ mask, kind }) => kind === 'canal' && [5, 10].includes(mask));
  for (let i = 0; i < delay; i++) state = act(level, state, level.tide ? 'wait' : straight);
  while (level.allocation !== undefined && state.southShare !== level.allocation && !inspect(level, state).lost) state = act(level, state, 'divide');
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
  test(`第 ${index + 1} 卷可获三星、二星和一星`, () => {
    const earned = new Set();
    for (let delay = 0; delay <= (level.limit ?? level.par + 6); delay += level.tide ? 1 : 2) {
      const result = inspect(level, solve(level, delay));
      if (result.won) earned.add(result.stars);
    }
    assert.deepEqual(earned, new Set([3, 2, 1]));
    if (level.tide) assert.equal(highWater(level.tide, level.limit), true);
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

test('三七分需要两条水路、正确配比与高水同时成立', () => {
  const level = levels[9];
  const solved = solve(level);
  const wrong = { ...solved, southShare: 5 };
  const status = inspect(level, wrong);
  assert.equal(status.southReady && status.northReady, true);
  assert.equal(status.allocationReady, false);
  assert.equal(status.won, false);
  const adjusted = act(level, wrong, 'divide');
  assert.equal(adjusted.southShare, 3);
  assert.equal(adjusted.turn, wrong.turn + 1);
  assert.equal(inspect(level, adjusted).won, highWater(level.tide, adjusted.turn));
  assert.equal(inspect(level, { ...solved, turn: 0 }).won, false);
  assert.equal(inspect(level, act(level, start(level), 'divide')).won, false);
});

test('分水板循环与存档恢复', () => {
  const level = levels[11];
  const first = start(level);
  const adjusted = act(level, first, 'divide');
  const next = act(level, adjusted, 'divide');
  assert.equal(act(level, next, 'divide').southShare, 5);
  assert.equal(restoreBoard(level, packBoard(adjusted)).southShare, 3);
  assert.equal(restoreBoard(level, packBoard(next)).southShare, 7);
  const { southShare, ...legacy } = packBoard(next);
  assert.equal(restoreBoard(level, legacy), undefined);
  assert.equal(restoreBoard(level, { ...legacy, southShare: 4 }), undefined);
  const early = start(levels[0]);
  assert.equal(act(levels[0], early, 'divide'), early);
});

test('旧版分水关卡存档即使原本可在最后一步通关也不恢复', () => {
  for (const { allocation, ...spec } of levels.slice(10)) {
    const oldLevel = buildLevel(spec);
    const level = buildLevel({ ...spec, allocation });
    const state = solve(oldLevel);
    const cell = inspect(oldLevel, state).route.find((index) => state.tiles[index].kind === 'canal');
    state.tiles[cell].mask = rotate(state.tiles[cell].mask, -1);
    state.turn = oldLevel.limit - 1;
    const saved = packBoard(state);
    const restored = restoreBoard(oldLevel, saved);
    assert.deepEqual(restored, state);
    assert.equal(inspect(oldLevel, act(oldLevel, restored, cell)).won, true);
    assert.equal(restoreBoard(level, saved), undefined);
  }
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

test('逆转可抵消顺转，两次操作各消耗一步', () => {
  const level = levels[1];
  const initial = start(level);
  const cell = level.source + 2;
  assert.equal(rotate(3, -1), 9);
  const clockwise = act(level, initial, cell);
  const reversed = act(level, clockwise, cell, -1);
  assert.deepEqual(reversed.tiles, initial.tiles);
  assert.equal(reversed.turn, 2);
});

test('寻找第一个断点，通关后不再提示断流', () => {
  const level = levels[0];
  const initial = start(level);
  assert.deepEqual(inspect(level, initial).gap, { cell: level.source, dir: 1 });
  const partial = act(level, initial, level.source + 1);
  const status = inspect(level, partial);
  assert.deepEqual(status.gap, { cell: level.source + 2, dir: 1 });
  assert.equal(status.incoming.get(level.source + 1), 8);
  assert.equal(inspect(level, solve(level)).gap, undefined);
});

test('图例根据关卡实际图块分类，且每张史实卡都有来源', () => {
  assert.equal(tileKinds(levels[3]).has('split'), true);
  assert.equal(tileKinds(levels[3]).has('gate'), false);
  for (const level of levels.slice(8)) {
    assert.equal(tileKinds(level).has('split'), true);
    assert.equal(tileKinds(level).has('tide'), true);
  }
  assert.equal(levels[11].tiles.filter((tile) => tile.kind === 'gate').length, 4);
  for (const level of levels) assert.match(level.citation.url, /^https:\/\//);
});

test('可恢复石渠方向、开门状态和水候，忽略无效存档', () => {
  const level = levels[8];
  const gate = level.tiles.findIndex(({ kind }) => kind === 'gate');
  const canal = level.tiles.findIndex(({ kind }) => kind === 'canal');
  const board = act(level, act(level, act(level, start(level), gate), canal, -1), 'wait');
  const packed = packBoard(board);
  assert.deepEqual(restoreBoard(level, JSON.parse(JSON.stringify(packed))), board);
  assert.deepEqual(inspect(level, restoreBoard(level, packed)), inspect(level, board));
  assert.equal(restoreBoard(level, packBoard(solve(level))), undefined);
  packed.cells[level.source] = 16;
  assert.equal(restoreBoard(level, packed), undefined);
});
