import { describe, it, expect } from 'vitest';
import { buildScript } from './script';
import { createEngine, STEP_MS, MAX_PARTICLES, reducedCap } from './engine';
import type { Launch } from './script';
import { FAMILY_SHOW_MS, MIDNIGHT_SHOW_MS } from '../timeline';

describe('script', () => {
  it('is deterministic', () => {
    expect(buildScript('midnight', MIDNIGHT_SHOW_MS, 5)).toEqual(buildScript('midnight', MIDNIGHT_SHOW_MS, 5));
  });
  it('differs by seed', () => {
    expect(buildScript('midnight', MIDNIGHT_SHOW_MS, 5)).not.toEqual(buildScript('midnight', MIDNIGHT_SHOW_MS, 6));
  });
  it.each([['family', FAMILY_SHOW_MS], ['midnight', MIDNIGHT_SHOW_MS]] as const)('%s sorted and in range', (show, len) => {
    const s = buildScript(show, len);
    expect(s.length).toBeGreaterThan(5);
    for (let i = 0; i < s.length; i++) {
      expect(s[i].t).toBeGreaterThanOrEqual(0);
      expect(s[i].t).toBeLessThan(len);
      if (i) expect(s[i].t).toBeGreaterThanOrEqual(s[i - 1].t);
    }
  });
  it('midnight is denser than family', () => {
    expect(buildScript('midnight', MIDNIGHT_SHOW_MS).length).toBeGreaterThan(buildScript('family', FAMILY_SHOW_MS).length * 2);
  });
});

describe('engine', () => {
  const script = buildScript('midnight', MIDNIGHT_SHOW_MS);
  it('fast-forward equals incremental stepping', () => {
    const a = createEngine(script);
    a.stepTo(450000);
    const b = createEngine(script);
    for (let t = 0; t <= 450000; t += STEP_MS) b.stepTo(t);
    expect(a.time()).toBe(b.time());
    expect(a.particles()).toEqual(b.particles());
    expect(a.particles().length).toBeGreaterThan(0);
  });
  it('particles all expire after the show', () => {
    const e = createEngine(script);
    e.stepTo(MIDNIGHT_SHOW_MS + 5000);
    expect(e.particles()).toHaveLength(0);
  });
});

describe('intensity (AC8)', () => {
  it('subdued has fewer, smaller launches than full for the same length', () => {
    const sub = buildScript('midnight', MIDNIGHT_SHOW_MS, 7, 'subdued');
    const full = buildScript('midnight', MIDNIGHT_SHOW_MS, 7, 'full');
    const mean = (l: { size: number }[]) => l.reduce((a, b) => a + b.size, 0) / l.length;
    expect(sub.length).toBeLessThan(full.length);
    expect(mean(sub)).toBeLessThan(mean(full));
  });
  it('defaults: family subdued, midnight full', () => {
    expect(buildScript('family', FAMILY_SHOW_MS, 3)).toEqual(buildScript('family', FAMILY_SHOW_MS, 3, 'subdued'));
    expect(buildScript('midnight', 60000, 3)).toEqual(buildScript('midnight', 60000, 3, 'full'));
  });
  it('full uses the extra burst kinds', () => {
    const kinds = new Set(buildScript('midnight', MIDNIGHT_SHOW_MS).map((l) => l.kind));
    expect(kinds.has('chrysanthemum') || kinds.has('palm') || kinds.has('crackle')).toBe(true);
  });
});

describe('particle cap (AC10)', () => {
  const kinds: Launch['kind'][] = ['peony', 'willow', 'ring', 'chrysanthemum', 'palm', 'crackle'];
  const heavy: Launch[] = Array.from({ length: 200 }, (_, i) => ({ t: 0, x: 0.5, y: 0.3, color: '#fff', size: 1.5, kind: kinds[i % 6] }));
  it('never exceeds the full cap', () => {
    const e = createEngine(heavy);
    for (let t = 0; t <= 5000; t += STEP_MS) { e.stepTo(t); expect(e.particles().length).toBeLessThanOrEqual(MAX_PARTICLES); }
    expect(MAX_PARTICLES).toBe(2500);
  });
  it('honours a reduced cap of at most 40%', () => {
    expect(reducedCap).toBeLessThanOrEqual(1000);
    const e = createEngine(heavy, { cap: reducedCap });
    let peak = 0;
    for (let t = 0; t <= 5000; t += STEP_MS) { e.stepTo(t); peak = Math.max(peak, e.particles().length); }
    expect(peak).toBeGreaterThan(0);
    expect(peak).toBeLessThanOrEqual(reducedCap);
  });
});

describe('resync and gentle mode (AC 1.5, 1.6)', () => {
  const script = buildScript('midnight', MIDNIGHT_SHOW_MS);
  it('jumping forward matches stepping through (after a hidden tab)', () => {
    const a = createEngine(script);
    a.stepTo(100000);
    a.resync(300000);
    a.stepTo(300000);
    const b = createEngine(script);
    b.stepTo(300000);
    expect(a.particles()).toEqual(b.particles());
  });
  it('going backwards (test-mode scrub) rebuilds from the start', () => {
    const a = createEngine(script);
    a.stepTo(200000);
    a.stepTo(5000);
    const b = createEngine(script);
    b.stepTo(5000);
    expect(a.time()).toBe(b.time());
    expect(a.particles()).toEqual(b.particles());
  });
  it('gentle mode has fewer, slower particles but is never empty', () => {
    const one = [{ t: 0, x: 0.5, y: 0.4, color: '#fff', size: 1, kind: 'peony' as const }];
    const full = createEngine(one); const soft = createEngine(one, { gentle: true });
    full.stepTo(500); soft.stepTo(500);
    expect(soft.particles().length).toBeGreaterThan(0);
    expect(soft.particles().length).toBeLessThan(full.particles().length);
    const speed = (e: typeof full) => Math.hypot(e.particles()[0].vx, e.particles()[0].vy);
    expect(speed(soft)).toBeLessThan(speed(full));
  });
});
