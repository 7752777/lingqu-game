export function isRightMouseClick({ button, pointerType }) {
  return button === 2 && pointerType === 'mouse';
}
