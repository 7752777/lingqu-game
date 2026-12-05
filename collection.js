export function puzzlePieces(best, count) {
  return Array.from({ length: count }, (_, index) => Number.isInteger(best[index]) && best[index] >= 1 && best[index] <= 3);
}

export function isNewPiece(best, index, count) {
  return Number.isInteger(index) && index >= 0 && index < count && !puzzlePieces(best, count)[index];
}
