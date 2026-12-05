import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatTime, maxLevelTime, mergeBestTimes, totalTime, validateEntry } from './ranking.js';

const times = Array(12).fill(2500);

test('保存本卷用时时保留其他标签页更新的成绩', () => {
  const stale = [12000, null, 9000];
  const saved = [5000, 7000];
  assert.deepEqual(mergeBestTimes(stale, saved, 0, 10000).slice(0, 3), [5000, 7000, 9000]);
  assert.deepEqual(mergeBestTimes(stale, saved, 2, 8000).slice(0, 3), [5000, 7000, 8000]);
});

test('排行榜规范姓名并从十二卷用时计算总分，不接受自报总分', () => {
  assert.deepEqual(validateEntry({ name: '  桂林水工  ', times, time: 1 }), { name: '桂林水工', time: 30000 });
  for (const name of [' ', '水'.repeat(13), '<img>', '水\n工']) assert.equal(validateEntry({ name, times }), null);
  assert.equal(formatTime(62567), '1:02.5');
});

test('排行榜拒绝缺失、过短或超出范围的通关用时', () => {
  for (const invalid of [times.slice(1), [...times.slice(1), 20], [...times.slice(1), maxLevelTime + 1],
    [...times.slice(1), '2500'], Array(12), [...times.slice(1), 2500.5]]) {
    assert.equal(totalTime(invalid), null);
  }
});
