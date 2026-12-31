export const YEAR = 2026;
export const FAMILY_SHOW_MS = 300_000;
export const MIDNIGHT_SHOW_MS = 600_000;

export type Phase =
  | 'before' | 'day' | 'family' | 'evening'
  | 'countdown' | 'final' | 'midnight' | 'happy' | 'greeting';

/** All boundaries use the visitor's local time. */
export function getBoundaries(): Record<string, Date> {
  const noon = new Date(YEAR, 11, 31, 12, 0, 0, 0);
  const nine = new Date(YEAR, 11, 31, 21, 0, 0, 0);
  const midnight = new Date(YEAR + 1, 0, 1, 0, 0, 0, 0);
  return {
    noon,
    nine,
    familyEnd: new Date(nine.getTime() + FAMILY_SHOW_MS),
    countdownStart: new Date(YEAR, 11, 31, 23, 30, 0, 0),
    final: new Date(YEAR, 11, 31, 23, 59, 0, 0),
    midnight,
    midnightEnd: new Date(midnight.getTime() + MIDNIGHT_SHOW_MS),
    greeting: new Date(YEAR + 1, 0, 2, 0, 0, 0, 0),
  };
}

export function getPhase(now: Date): Phase {
  const b = getBoundaries();
  const n = now.getTime();
  if (n < b.noon.getTime()) return 'before';
  if (n < b.nine.getTime()) return 'day';
  if (n < b.familyEnd.getTime()) return 'family';
  if (n < b.countdownStart.getTime()) return 'evening';
  if (n < b.final.getTime()) return 'countdown';
  if (n < b.midnight.getTime()) return 'final';
  if (n < b.midnightEnd.getTime()) return 'midnight';
  if (n < b.greeting.getTime()) return 'happy';
  return 'greeting';
}

export function msToMidnight(now: Date): number {
  return Math.max(0, getBoundaries().midnight.getTime() - now.getTime());
}

export function showOffsetMs(now: Date, phase: 'family' | 'midnight'): number {
  const b = getBoundaries();
  const start = phase === 'family' ? b.nine : b.midnight;
  return now.getTime() - start.getTime();
}

/** 60 down to 1 during the final minute. */
export function countdownSeconds(now: Date): number {
  return Math.max(1, Math.ceil(msToMidnight(now) / 1000));
}
