import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { panels } from './panels';

const STORY_TITLES = [
  'Gout Gout Shatters the 200m World Junior Record',
  'A Teenager’s Heroic Four-Hour Ocean Swim',
  'Australia Wins the 2026 Women’s T20 World Cup',
  'The Socceroos’ Thrilling FIFA World Cup Run',
  'Signing of the Australia–European Union Free Trade Agreement',
  'Brisbane Lions Claim the AFL Premiership in a Thriller',
  'Sydney Roosters Edge Out the Knights in a One-Point NRL Classic',
  'Baz Luhrmann’s EPiC: Elvis Presley in Concert Hits Cinemas',
  'Record-Breaking Tourism Across Sydney and Tasmania',
  'Major Pacific Partnerships Strengthened',
];
const dir = path.resolve(__dirname, '../assets/panels');

describe('panels content (AC2)', () => {
  it('has at least 16 panels with unique ids and non-empty fields', () => {
    expect(panels.length).toBeGreaterThanOrEqual(16);
    expect(new Set(panels.map((p) => p.id)).size).toBe(panels.length);
    for (const p of panels) {
      expect(p.title).toBeTruthy();
      expect(p.body).toBeTruthy();
      expect(p.image).toBeTruthy();
    }
  });
  it('contains all 10 supplied stories', () => {
    const titles = panels.filter((p) => p.kind === 'story').map((p) => p.title);
    for (const t of STORY_TITLES) expect(titles).toContain(t);
  });
  it('has at least 5 loved panels each with a Wikipedia source', () => {
    const loved = panels.filter((p) => p.kind === 'loved');
    expect(loved.length).toBeGreaterThanOrEqual(5);
    for (const p of loved) expect(p.source).toMatch(/^https:\/\/en\.wikipedia\.org\/wiki\/./);
  });
});

describe('panel backdrops (AC3)', () => {
  it.each(panels.map((p) => p.id))('%s svg is valid, light and self-contained', (id) => {
    const file = path.join(dir, `${id}.svg`);
    expect(fs.existsSync(file)).toBe(true);
    expect(fs.statSync(file).size).toBeLessThan(150 * 1024);
    const svg = fs.readFileSync(file, 'utf8');
    expect(svg).not.toMatch(/<script/i);
    expect(svg).not.toMatch(/href\s*=\s*["']https?:/i);
    const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
    expect(doc.querySelector('parsererror')).toBeNull();
    expect(doc.querySelectorAll('g').length).toBeGreaterThanOrEqual(3);
    expect(doc.querySelectorAll('linearGradient, radialGradient').length).toBeGreaterThanOrEqual(1);
    expect(doc.querySelectorAll('filter').length).toBeLessThanOrEqual(3);
    const ids = [...doc.querySelectorAll('[id]')].map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
