import { describe, it, expect } from 'vitest';
import { buildScript } from './script';
import { createEngine, STEP_MS } from './engine';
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
