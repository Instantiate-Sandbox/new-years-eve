import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const css = fs.readFileSync(path.resolve(__dirname, 'styles.css'), 'utf8');
const rule = (sel: string) => {
  const m = css.match(new RegExp(`(^|\\n)${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{([^}]*)\\}`));
  return m ? m[2] : '';
};

function lum(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const token = (name: string) => css.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`))![1];

describe('responsive CSS (AC13)', () => {
  it('uses viewport-unit layout for the carousel', () => {
    for (const sel of ['.carousel', '.carousel-panel']) {
      expect(rule(sel)).toMatch(/100dvh/);
      expect(rule(sel)).toMatch(/100vw/);
    }
  });
  it('prevents horizontal scroll at the root', () => {
    expect(rule('html, body, #root')).toMatch(/overflow-x:\s*hidden/);
  });
  it('respects safe-area insets', () => expect(css).toMatch(/env\(safe-area-inset-bottom\)/));
  it('has 44px arrow buttons', () => {
    expect(rule('.carousel-btn')).toMatch(/min-width:\s*44px/);
    expect(rule('.carousel-btn')).toMatch(/min-height:\s*44px/);
  });
  it('has a visible focus style', () => expect(css).toMatch(/:focus-visible\s*\{[^}]*outline/));
  it('fireworks canvas ignores pointer events', () => expect(rule('.fireworks-canvas, .show-fallback')).toMatch(/pointer-events:\s*none/));
  it('turns the card into a bottom sheet on small screens', () => {
    expect(css).toMatch(/@media \(max-width: 600px\)[\s\S]*\.carousel-card\s*\{[^}]*left:\s*0[^}]*right:\s*0/);
  });
  it('disables transform transitions for reduced motion', () => {
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)[\s\S]*transform:\s*none/);
  });
});

describe('contrast (AC14)', () => {
  it('card text on card background is at least 4.5:1', () => {
    expect(ratio(token('--card-fg'), token('--card-bg'))).toBeGreaterThanOrEqual(4.5);
  });
  it('links on the card are at least 4.5:1', () => {
    expect(ratio(token('--card-link'), token('--card-bg'))).toBeGreaterThanOrEqual(4.5);
  });
  it('heading gold on the card is at least 4.5:1', () => {
    expect(ratio(token('--gold'), token('--card-bg'))).toBeGreaterThanOrEqual(4.5);
  });
});
