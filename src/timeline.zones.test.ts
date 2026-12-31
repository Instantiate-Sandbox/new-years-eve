import { describe, it, expect, afterAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

// Every boundary is built from local Date fields, so the same wall time gives the same answer in any zone.
const zones = ['Australia/Sydney', 'America/Los_Angeles', 'Pacific/Auckland'];
const original = process.env.TZ;
afterAll(() => { if (original === undefined) delete process.env.TZ; else process.env.TZ = original; });

const walls: [string, () => Date][] = [
  ['noon', () => new Date(2026, 11, 31, 12)],
  ['21:00', () => new Date(2026, 11, 31, 21)],
  ['21:04:59.999', () => new Date(2026, 11, 31, 21, 4, 59, 999)],
  ['21:05', () => new Date(2026, 11, 31, 21, 5)],
  ['23:30', () => new Date(2026, 11, 31, 23, 30)],
  ['23:59:30', () => new Date(2026, 11, 31, 23, 59, 30)],
  ['00:00', () => new Date(2027, 0, 1)],
  ['00:10', () => new Date(2027, 0, 1, 0, 10)],
  ['2 Jan', () => new Date(2027, 0, 2)],
];

async function snapshot() {
  const t = await import('./timeline');
  return walls.map(([n, mk]) => {
    const d = mk();
    return [n, t.getPhase(d), t.msToMidnight(d), t.countdownSeconds(d), t.showOffsetMs(d, 'family'), t.showOffsetMs(d, 'midnight')];
  });
}

describe('timeline in several time zones (AC 4.2)', () => {
  it('gives identical results in zones east and west of UTC', async () => {
    const results: unknown[] = [];
    for (const tz of zones) {
      process.env.TZ = tz;
      results.push(await snapshot());
    }
    process.env.TZ = 'America/Los_Angeles';
    expect(new Date(2026, 11, 31).getTimezoneOffset()).toBeGreaterThan(0); // west of UTC
    process.env.TZ = 'Australia/Sydney';
    expect(new Date(2026, 11, 31).getTimezoneOffset()).toBeLessThan(0); // east of UTC
    expect(results[1]).toEqual(results[0]);
    expect(results[2]).toEqual(results[0]);
    const phases = (results[0] as unknown[][]).map((r) => r[1]);
    expect(phases).toEqual(['day', 'family', 'family', 'evening', 'countdown', 'final', 'midnight', 'happy', 'greeting']);
  });
  it('timeline code has no UTC or zone names (AC 4.1)', () => {
    const files = ['timeline.ts', 'fireworks/script.ts', 'audio/schedule.ts', 'audio/music.ts', 'clock/ClockProvider.tsx', 'testmode/TestPanel.tsx', 'testmode/TestMode.tsx'];
    for (const f of files) {
      const p = path.resolve(__dirname, f);
      if (!fs.existsSync(p)) continue;
      const src = fs.readFileSync(p, 'utf8');
      expect(src, f).not.toMatch(/UTC|getTimezoneOffset|Australia\/|America\/|Pacific\//);
    }
  });
});
