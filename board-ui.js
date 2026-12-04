export const compass = ['北', '东', '南', '西'];

export function isRightMouseClick({ button, pointerType }) {
  return button === 2 && pointerType === 'mouse';
}

export function describeBreak({ cell, dir }, width) {
  const row = Math.floor(cell / width) + 1;
  const column = cell % width + 1;
  return `第${row}行第${column}列 · 水流向${compass[dir]}处断开`;
}
