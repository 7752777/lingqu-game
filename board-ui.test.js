import assert from 'node:assert/strict';
import { test } from 'node:test';
import { describeBreak, isRightMouseClick } from './board-ui.js';

test('只有鼠标右键菜单事件才可逆转石渠', () => {
  assert.equal(isRightMouseClick({ button: 2, pointerType: 'mouse' }), true);
  assert.equal(isRightMouseClick({ button: 0, pointerType: 'mouse' }), false);
  assert.equal(isRightMouseClick({ button: 2, pointerType: '' }), false);
  assert.equal(isRightMouseClick({ button: 2, pointerType: 'touch' }), false);
  assert.equal(isRightMouseClick({ button: 2, pointerType: 'pen' }), false);
  assert.equal(isRightMouseClick({ button: 2 }), false);
});

test('断流提示包含从一开始计数的行列及水流方向', () => {
  assert.equal(describeBreak({ cell: 15, dir: 1 }, 6), '第3行第4列 · 水流向东处断开');
  assert.equal(describeBreak({ cell: 0, dir: 0 }, 5), '第1行第1列 · 水流向北处断开');
  assert.equal(describeBreak({ cell: 11, dir: 2 }, 6), '第2行第6列 · 水流向南处断开');
  assert.equal(describeBreak({ cell: 12, dir: 3 }, 6), '第3行第1列 · 水流向西处断开');
});
