import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isRightMouseClick } from './board-ui.js';

test('只有鼠标右键菜单事件才可逆转石渠', () => {
  assert.equal(isRightMouseClick({ button: 2, pointerType: 'mouse' }), true);
  assert.equal(isRightMouseClick({ button: 0, pointerType: 'mouse' }), false);
  assert.equal(isRightMouseClick({ button: 2, pointerType: '' }), false);
  assert.equal(isRightMouseClick({ button: 2, pointerType: 'touch' }), false);
  assert.equal(isRightMouseClick({ button: 2, pointerType: 'pen' }), false);
  assert.equal(isRightMouseClick({ button: 2 }), false);
});
