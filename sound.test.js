import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fluteOffset, readSound, scoreFor, soundKey } from './sound.js';

const storageFrom = (values) => ({ getItem: (key) => values.get(key) ?? null });

test('十二卷和主要界面分别使用各自的配乐，未知界面回到首页旋律', () => {
  assert.equal(new Set(Array.from({ length: 12 }, (_, i) => JSON.stringify(scoreFor(i)))).size, 12);
  assert.notDeepEqual(scoreFor('learning'), scoreFor('map'));
  assert.notDeepEqual(scoreFor('opening'), scoreFor('home'));
  assert.equal(scoreFor('unknown'), scoreFor('home'));
  assert.equal(scoreFor('constructor'), scoreFor('home'));
});

test('音声默认静音并保留旧版声音开关的偏好', () => {
  assert.deepEqual(readSound(storageFrom(new Map())), { muted: true, volume: 40 });
  const legacy = storageFrom(new Map([['lingqu-audio-v1', 'on']]));
  assert.deepEqual(readSound(legacy), { muted: false, volume: 40 });
});

test('卷首箫音在卷首自动关闭之前响起', () => {
  assert.ok(fluteOffset('opening', scoreFor('opening')[1]) < 4);
});

test('恢复音量与静音设置并将音量限制在滑杆范围', () => {
  const values = new Map([[soundKey, JSON.stringify({ muted: true, volume: 67 })]]);
  const storage = storageFrom(values);
  assert.deepEqual(readSound(storage), { muted: true, volume: 67 });
  values.set(soundKey, JSON.stringify({ muted: false, volume: 112 }));
  assert.deepEqual(readSound(storage), { muted: false, volume: 100 });
  values.set(soundKey, '{');
  assert.deepEqual(readSound(storage), { muted: true, volume: 40 });
});
