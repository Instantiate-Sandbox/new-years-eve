import { describe, it, expect } from 'vitest';
import { buildScript } from './script';
import { createEngine, STEP_MS, MAX_PARTICLES, reducedCap, riseMs, RISE_MIN_MS, RISE_MAX_MS, BURST_LIFE, BURST_SPEED, GENTLE_SPEED_FACTOR, GENTLE_LIFE_FACTOR, MAX_LIFE_MS } from './engine';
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

describe('rising shells and slower bursts (issue 14)', () => {
  const T = 6000;
  const one = (kind: Launch['kind'] = 'peony', t = T): Launch[] => [{ t, x: 0.4, y: 0.3, color: '#fff', size: 1, kind }];
  it('shell exists before the burst and is gone at it', () => {
    const e = createEngine(one());
    e.stepTo(T - 100);
    expect(e.shells()).toHaveLength(1);
    const s = e.shells()[0];
    expect(s.y).toBeGreaterThan(0.3); expect(s.y).toBeLessThanOrEqual(1);
    expect(Math.abs(s.x - 0.4)).toBeLessThan(0.01);
    e.stepTo(T + 32);
    expect(e.shells()).toHaveLength(0);
    expect(e.particles().length).toBeGreaterThan(0);
  });
  it('shell y never increases and ends near the burst y', () => {
    const e = createEngine(one());
    let prev = 2;
    for (let t = T - 1900; t <= T; t += 16) {
      e.stepTo(t);
      for (const s of e.shells()) { expect(s.y).toBeLessThanOrEqual(prev + 1e-9); prev = s.y; }
    }
    expect(prev).toBeLessThan(0.31);
  });
  it('rise time is within 1200..1800 for 50 indices', () => {
    for (let i = 0; i < 50; i++) { expect(riseMs(i)).toBeGreaterThanOrEqual(RISE_MIN_MS); expect(riseMs(i)).toBeLessThanOrEqual(RISE_MAX_MS); }
  });
  it('shell decelerates', () => {
    const e = createEngine(one());
    const rise = riseMs(0); const start = T - rise;
    const yAt = (t: number) => { const f = createEngine(one()); f.stepTo(t); return f.shells()[0].y; };
    const q = Math.floor(rise / 4 / 16) * 16;
    const first = yAt(start + 16) - yAt(start + 16 + q);
    const last = yAt(T - 16 - q) - yAt(T - 16);
    expect(first).toBeGreaterThan(last);
    void e;
  });
  it('burst starts at the launch point then falls with gravity', () => {
    const e = createEngine(one());
    const meanY = () => e.particles().reduce((a, p) => a + p.y, 0) / e.particles().length;
    e.stepTo(T + 32);
    expect(Math.abs(meanY() - 0.3)).toBeLessThan(0.02);
    e.stepTo(T + 200); const early = meanY();
    e.stepTo(T + 3000); expect(meanY()).toBeGreaterThan(early);
  });
  it('constants are slower and longer-lived', () => {
    const e = createEngine(one());
    e.stepTo(T + 20);
    const sp = e.particles().map((p) => Math.hypot(p.vx, p.vy)).sort((a, b) => a - b);
    expect(sp[Math.floor(sp.length / 2)]).toBeLessThanOrEqual(0.00016 * 0.65);
    for (const k of ['peony', 'willow', 'ring', 'chrysanthemum', 'palm'] as const) {
      const f = createEngine(one(k)); f.stepTo(T + 20);
      for (const p of f.particles()) { expect(p.life).toBeGreaterThanOrEqual(BURST_LIFE.min); expect(p.life).toBeLessThanOrEqual(BURST_LIFE.max); }
    }
    const g = createEngine(one(), { gentle: true }); g.stepTo(T + 20);
    const maxSpeed = (x: typeof e) => Math.max(...x.particles().map((p) => Math.hypot(p.vx, p.vy)));
    expect(maxSpeed(g)).toBeLessThanOrEqual(0.6 * BURST_SPEED.max * 1.2);
    expect(GENTLE_SPEED_FACTOR).toBeLessThanOrEqual(0.6);
    expect(Math.min(...g.particles().map((p) => p.life))).toBeGreaterThan(BURST_LIFE.min * (GENTLE_LIFE_FACTOR - 0.01));
    expect(MAX_LIFE_MS).toBe(RISE_MAX_MS + BURST_LIFE.max * GENTLE_LIFE_FACTOR);
  });
  it('early launch starts its shell at offset 0', () => {
    const e = createEngine(one('peony', 500));
    e.stepTo(100);
    expect(e.shells()).toHaveLength(1);
    const s = e.shells()[0];
    expect(Number.isFinite(s.y)).toBe(true);
    expect(s.y).toBeLessThanOrEqual(1);
  });
  it('scrub back then forward, and mid-show join, equal a fresh run', () => {
    const script = buildScript('midnight', MIDNIGHT_SHOW_MS);
    const X = script[40].t - 700;
    const fresh = createEngine(script); fresh.stepTo(X);
    const scrub = createEngine(script); scrub.stepTo(X + 50000); scrub.stepTo(1000); scrub.stepTo(X);
    const jump = createEngine(script); jump.stepTo(20000); jump.resync(X); jump.stepTo(X);
    for (const e of [scrub, jump]) {
      expect(JSON.stringify(e.shells())).toBe(JSON.stringify(fresh.shells()));
      expect(JSON.stringify(e.particles())).toBe(JSON.stringify(fresh.particles()));
    }
    expect(fresh.shells().length).toBeGreaterThan(0);
  });
});

describe('isEmpty', () => {
  it('is true before any launch and after everything has died, false mid-show', () => {
    const script = [{ t: 2000, x: 0.5, y: 0.3, kind: 'peony' as const, color: '#fff', size: 1 }];
    const e = createEngine(script as never);
    expect(e.isEmpty()).toBe(true);
    e.stepTo(2500);
    expect(e.isEmpty()).toBe(false);
    e.stepTo(2000 + MAX_LIFE_MS + 100);
    expect(e.isEmpty()).toBe(true);
  });
});
