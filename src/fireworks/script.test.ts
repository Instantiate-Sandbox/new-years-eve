import { describe, it, expect } from 'vitest';
import { buildScript } from './script';
import { FAMILY_SHOW_MS, MIDNIGHT_SHOW_MS } from '../timeline';

const shows = [['family', FAMILY_SHOW_MS], ['midnight', MIDNIGHT_SHOW_MS]] as const;
describe.each(shows)('buildScript %s', (show, len) => {
  const s = buildScript(show, len);
  it('every launch bursts in the top half', () => { for (const l of s) expect(l.y).toBeLessThanOrEqual(0.5); });
  it('launches are staggered by at least 120 ms', () => {
    for (let i = 1; i < s.length; i++) expect(s[i].t - s[i - 1].t).toBeGreaterThanOrEqual(120);
  });
  it('is deterministic, sorted and within the show', () => {
    expect(buildScript(show, len)).toEqual(s);
    expect(s[0].t).toBeGreaterThanOrEqual(0);
    for (let i = 0; i < s.length; i++) {
      expect(s[i].t).toBeLessThanOrEqual(len - 1);
      if (i) expect(s[i].t).toBeGreaterThanOrEqual(s[i - 1].t);
    }
  });
});
