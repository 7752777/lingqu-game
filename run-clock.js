export function restoreElapsed(saved) {
  const elapsed = saved?.elapsed;
  return Number.isSafeInteger(elapsed) && elapsed >= 0 ? elapsed : null;
}

export function elapsedWithSession(elapsed, now, readyAt) {
  return elapsed === null ? null : elapsed + Math.max(0, Math.round(now - readyAt));
}

export function shouldCheckpoint(run) {
  return Boolean(run?.hasPlayed && !run.won);
}
