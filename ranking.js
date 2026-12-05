export const leaderboardSize = 20;
export const maxLevelTime = 24 * 60 * 60 * 1000;
const volumeCount = 12;
const minimumLevelTime = 100;

export function normalizeName(value) {
  if (typeof value !== 'string') return null;
  const name = value.normalize('NFC').trim();
  return [...name].length <= 12 && /^[\p{L}\p{N}][\p{L}\p{N}\p{M} ·.'’-]*$/u.test(name) ? name : null;
}

export function validLevelTime(ms) {
  return Number.isSafeInteger(ms) && ms >= minimumLevelTime && ms <= maxLevelTime;
}

export function mergeBestTimes(current, saved, index, time) {
  return Array.from({ length: volumeCount }, (_, chapter) => {
    const candidates = [current?.[chapter], saved?.[chapter], chapter === index ? time : null].filter(validLevelTime);
    return candidates.length ? Math.min(...candidates) : null;
  });
}

export function totalTime(times) {
  if (!Array.isArray(times) || times.length !== volumeCount ||
      Array.from(times).some((ms) => !validLevelTime(ms))) return null;
  return times.reduce((total, ms) => total + ms, 0);
}

export function validateEntry(body) {
  const name = normalizeName(body?.name);
  const time = totalTime(body?.times);
  return name && time !== null ? { name, time } : null;
}

export function formatTime(ms) {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}.${Math.floor(ms / 100) % 10}`;
}
