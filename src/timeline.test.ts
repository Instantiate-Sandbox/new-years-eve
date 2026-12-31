import { describe, it, expect } from 'vitest';
import {
  getPhase, getBoundaries, msToMidnight, showOffsetMs, countdownSeconds,
  FAMILY_SHOW_MS, MIDNIGHT_SHOW_MS, type Phase,
} from './timeline';

const d = (m: number, day: number, h = 0, mi = 0, s = 0, ms = 0) =>
  new Date(2026, m, day, h, mi, s, ms);
const t = (base: Date, delta: number) => new Date(base.getTime() + delta);

const boundaries: [string, Date, Phase, Phase][] = [
  ['noon', d(11, 31, 12), 'before', 'day'],
  ['9pm', d(11, 31, 21), 'day', 'family'],
  ['family end', t(d(11, 31, 21), FAMILY_SHOW_MS), 'family', 'evening'],
  ['23:30', d(11, 31, 23, 30), 'evening', 'countdown'],
  ['23:59', d(11, 31, 23, 59), 'countdown', 'final'],
  ['midnight', new Date(2027, 0, 1), 'final', 'midnight'],
  ['midnight end', t(new Date(2027, 0, 1), MIDNIGHT_SHOW_MS), 'midnight', 'happy'],
  ['2 Jan', new Date(2027, 0, 2), 'happy', 'greeting'],
];

describe('getPhase boundaries', () => {
  for (const [name, b, before, after] of boundaries) {
    it(`${name}: -1ms, exact, +1ms`, () => {
      expect(getPhase(t(b, -1))).toBe(before);
      expect(getPhase(b)).toBe(after);
      expect(getPhase(t(b, 1))).toBe(after);
    });
  }
  it('far future is greeting', () => {
    expect(getPhase(new Date(2030, 5, 1))).toBe('greeting');
  });
  it('early date is before', () => {
    expect(getPhase(new Date(2026, 5, 1))).toBe('before');
  });
  it('boundaries exposes all', () => {
    expect(Object.keys(getBoundaries()).length).toBeGreaterThanOrEqual(7);
  });
});

describe('family show window (AC 1.7)', () => {
  it('is 21:00:00 to 21:05:00', () => {
    expect(FAMILY_SHOW_MS).toBe(300_000);
    expect(getPhase(d(11, 31, 21, 4, 59, 999))).toBe('family');
    expect(getPhase(d(11, 31, 21, 5))).toBe('evening');
  });
});

describe('helpers', () => {
  it('countdownSeconds', () => {
    expect(countdownSeconds(d(11, 31, 23, 59, 0, 0))).toBe(60);
    expect(countdownSeconds(d(11, 31, 23, 59, 59, 999))).toBe(1);
    expect(countdownSeconds(d(11, 31, 23, 59, 55))).toBe(5);
  });
  it('showOffsetMs', () => {
    expect(showOffsetMs(new Date(2027, 0, 1, 0, 7, 30), 'midnight')).toBe(450000);
    expect(showOffsetMs(d(11, 31, 21, 1, 0), 'family')).toBe(60000);
  });
  it('msToMidnight', () => {
    expect(msToMidnight(d(11, 31, 23, 59, 59, 500))).toBe(500);
    expect(msToMidnight(new Date(2027, 0, 1, 0, 0, 1))).toBe(0);
  });
});
