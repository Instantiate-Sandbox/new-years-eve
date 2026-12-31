import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import App from './App';

const root = path.resolve(__dirname);
const walk = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const files = walk(root);
const rel = (f: string) => path.relative(root, f);
const source = files.filter((f) => /\.(css|ts|tsx)$/.test(f) && !/\.test\.tsx?$/.test(f) && !f.includes(`${path.sep}test${path.sep}`));
const HEX = /#[0-9a-fA-F]{3,8}\b/;

describe('brand tokens (AC 6.1, 6.2)', () => {
  const brand = fs.readFileSync(path.join(root, 'brand.css'), 'utf8');
  it('has no hex colours outside brand.css and draw.ts', () => {
    const offenders = source.filter((f) => !['brand.css', path.join('fireworks', 'draw.ts')].includes(rel(f)) && HEX.test(fs.readFileSync(f, 'utf8')));
    expect(offenders.map(rel)).toEqual([]);
  });
  it('has no rgb()/hsl() colour literals outside brand.css', () => {
    const offenders = source.filter((f) => rel(f) !== 'brand.css' && /\b(rgba?|hsla?)\(\s*\d/.test(fs.readFileSync(f, 'utf8')));
    expect(offenders.map(rel)).toEqual([]);
  });
  it('defines colour, radius, spacing and type tokens from the brand spec', () => {
    for (const t of ['--navy: #0e1b38', '--electric: #3b74ff', '--primary: #2a62ee', '--primary-hover: #1f4fc7', '--radius-chip: 8px', '--radius-button: 12px',
      '--radius-card: 18px', '--radius-hero: 28px', '--radius-pill: 999px', '--space-1: 4px', '--space-16: 64px', '--text-display: 64px', '--tracking-display: -0.04em', '--border-width: 1.5px']) {
      expect(brand, t).toContain(t);
    }
    expect(brand).toMatch(/:root\[data-theme='light'\]/);
  });
  it('self-hosts Plus Jakarta Sans with font-display: swap and no third-party request', () => {
    expect(brand).toMatch(/font-family:\s*'Plus Jakarta Sans'/);
    expect(brand).toMatch(/font-display:\s*swap/);
    const urls = [...brand.matchAll(/url\(['"]?([^'")]+)/g)].map((m) => m[1]);
    expect(urls.length).toBeGreaterThan(0);
    for (const u of urls) {
      expect(u).toMatch(/^\.\/assets\/fonts\/.+\.woff2$/);
      expect(fs.existsSync(path.join(root, u))).toBe(true);
    }
    for (const f of [...source, path.resolve(root, '..', 'index.html')]) expect(fs.readFileSync(f, 'utf8'), rel(f)).not.toMatch(/https?:\/\/[^'")\s]*(fonts\.g|gstatic|fonts\.)/);
    expect(fs.readFileSync(path.resolve(root, '..', 'CREDITS.md'), 'utf8')).toMatch(/Plus Jakarta Sans[\s\S]*(OFL|Open Font License)/);
  });
  it('index.html is Australian English with the dark theme', () => {
    expect(fs.readFileSync(path.resolve(root, '..', 'index.html'), 'utf8')).toMatch(/lang="en-AU"[^>]*data-theme="dark"/);
  });
  it('main.tsx imports brand.css once, before styles.css', () => {
    const m = fs.readFileSync(path.join(root, 'main.tsx'), 'utf8');
    expect(m.match(/brand\.css/g)).toHaveLength(1);
    expect(m.indexOf('brand.css')).toBeLessThan(m.indexOf('styles.css'));
  });
  it('the logo is the Step up mark in the reversed colours', () => {
    const svg = fs.readFileSync(path.join(root, 'assets', 'logo.svg'), 'utf8');
    expect(svg).toContain('aria-label="Instantiate"');
    expect(svg).toContain('#8DABFF');
    expect(svg.match(/<rect/g)).toHaveLength(3);
  });
});

describe('voice (AC 6.5)', () => {
  it('uses Australian spelling in user-facing copy', () => {
    const offenders: string[] = [];
    for (const f of source.filter((f) => /\.tsx$/.test(f) || /content[\\/]panels\.ts$/.test(f))) {
      // Only text between tags, string literals and JSX text; class names and identifiers are skipped by the word list above.
      const text = fs.readFileSync(f, 'utf8').replace(/className="[^"]*"/g, '').replace(/\b(?:import|from)\s+[^;\n]+/g, '').replace(/(?:^|\n)\s*(?:\/\/|\*|\/\*).*/g, '');
      if (/>[^<>{}]*\b(colors?|favorites?|center(ed)?|neighbors?|honor|organize)\b/i.test(text) || /(['"`])[^'"`\n]*\b(favorites?|neighbors?|honor|organize[sd]?)\b[^'"`\n]*\1/i.test(text)) offenders.push(rel(f));
    }
    expect(offenders).toEqual([]);
  });
  it('avoids em dashes and hype words in user-facing copy', () => {
    const offenders = source.filter((f) => /\.tsx$/.test(f)).filter((f) => /—|\b(revolutionary|unleash|supercharge|seamless)\b/i.test(fs.readFileSync(f, 'utf8')));
    expect(offenders.map(rel)).toEqual([]);
  });
});

describe('footer and logo in every phase (AC 6.3, 6.4)', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as never;
  });
  afterEach(() => vi.useRealTimers());
  const phases: [string, Date][] = [
    ['before', new Date(2026, 11, 31, 9)], ['day', new Date(2026, 11, 31, 15)], ['family', new Date(2026, 11, 31, 21, 1)], ['evening', new Date(2026, 11, 31, 22)],
    ['countdown', new Date(2026, 11, 31, 23, 45)], ['final', new Date(2026, 11, 31, 23, 59, 30)], ['midnight', new Date(2027, 0, 1, 0, 1)],
    ['happy', new Date(2027, 0, 1, 3)], ['greeting', new Date(2027, 0, 5)],
  ];
  const viewports: [string, number, number][] = [['phone', 390, 844], ['tablet', 820, 1180], ['desktop', 1440, 900]];
  describe.each(viewports)('%s', (_v, w, h) => {
    beforeEach(() => { vi.stubGlobal('innerWidth', w); vi.stubGlobal('innerHeight', h); });
    afterEach(() => vi.unstubAllGlobals());
    it.each(phases)('footer in %s', (_n, d) => {
      vi.setSystemTime(d);
      const { container } = render(<App />);
      const a = screen.getByRole('link', { name: 'An Instantiate app' });
      expect(a).toHaveAttribute('href', 'https://instantiate.com.au');
      expect(a.getAttribute('rel')).toContain('noopener');
      // A small bar at the foot of the screen that sits below the overlays, so it cannot cover the countdown.
      expect(container.querySelector('.brand-footer')).toContainElement(a);
    });
  });
  it.each([['day', phases[1][1]], ['happy', phases[7][1]], ['greeting', phases[8][1]]])('shows the Instantiate logo with alt text in %s', (_n, d) => {
    vi.setSystemTime(d);
    render(<App />);
    expect(screen.getAllByRole('img', { name: 'Instantiate' }).length).toBeGreaterThan(0);
  });
});
