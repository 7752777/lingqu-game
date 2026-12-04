import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readSound, soundKey } from './sound.js';

const storageFrom = (values) => ({ getItem: (key) => values.get(key) ?? null });

test('音声默认静音并保留旧版声音开关的偏好', () => {
  assert.deepEqual(readSound(storageFrom(new Map())), { muted: true, volume: 40 });
  const legacy = storageFrom(new Map([['lingqu-audio-v1', 'on']]));
  assert.deepEqual(readSound(legacy), { muted: false, volume: 40 });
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
