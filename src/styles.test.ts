import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const css = fs.readFileSync(path.resolve(__dirname, 'styles.css'), 'utf8');
const brand = fs.readFileSync(path.resolve(__dirname, 'brand.css'), 'utf8');
const rule = (sel: string) => {
  const m = css.match(new RegExp(`(^|\\n)${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{([^}]*)\\}`));
  return m ? m[2] : '';
};

function lum(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const token = (name: string) => brand.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`))![1];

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
    expect(rule('.carousel-btn')).toMatch(/min-width:\s*var\(--tap-target\)/);
    expect(rule('.carousel-btn')).toMatch(/min-height:\s*var\(--tap-target\)/);
    expect(brand).toMatch(/--tap-target:\s*44px/);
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

describe('contrast (AC14, AC 3.3)', () => {
  it('ink on raised surface (cards) is at least 4.5:1', () => {
    expect(ratio(token('--ink'), token('--surface-raised'))).toBeGreaterThanOrEqual(4.5);
  });
  it('muted ink and links on the raised surface are at least 4.5:1', () => {
    expect(ratio(token('--ink-muted'), token('--surface-raised'))).toBeGreaterThanOrEqual(4.5);
    expect(ratio(token('--primary-text'), token('--surface-raised'))).toBeGreaterThanOrEqual(4.5);
  });
  it('white text on the primary button is at least 4.5:1', () => {
    expect(ratio(token('--on-primary'), token('--primary'))).toBeGreaterThanOrEqual(4.5);
  });
  it.each([['white', 255], ['black', 0]])('countdown text over its scrim stays at least 4.5:1 on a %s backdrop', (_n, v) => {
    const a = Number(brand.match(/--scrim-alpha:\s*([0-9.]+)/)![1]);
    const navy = [1, 3, 5].map((i) => parseInt(token('--navy').slice(i, i + 2), 16));
    const blend = '#' + navy.map((c) => Math.round(c * a + v * (1 - a)).toString(16).padStart(2, '0')).join('');
    expect(ratio(token('--ink'), blend)).toBeGreaterThanOrEqual(4.5);
  });
  it('the scrim token matches the alpha used for the calculation', () => {
    expect(brand).toMatch(/--scrim:\s*rgb\(14 27 56 \/ 0\.82\)/);
  });
});

describe('hero countdown CSS (AC 3.1)', () => {
  it('scales digits with clamp() and centres them', () => {
    expect(css).toMatch(/\.countdown-hms\s*\{[^}]*--digit-size:\s*clamp\(/);
    expect(css).toMatch(/\.countdown-digits\s*\{[^}]*font-size:\s*var\(--digit-size\)/);
    expect(rule('.overlay')).toMatch(/align-items:\s*center/);
    expect(rule('.overlay')).toMatch(/justify-content:\s*center/);
  });
  it('has a landscape-phone rule so the digits fit the short viewport', () => {
    expect(css).toMatch(/@media \(orientation: landscape\) and \(max-height: 500px\)/);
  });
});

describe('fireworks dim overlay (issue 10)', () => {
  it('is a click-through fixed layer between carousel and canvas', () => {
    const r = rule('.fireworks-dim');
    expect(r).toMatch(/pointer-events:\s*none/);
    expect(r).toMatch(/background:\s*var\(--dim\)/);
    expect(brand).toMatch(/--dim:\s*rgb\(0 0 0 \/ 0\.85\)/);
    expect(r).toMatch(/opacity:\s*0/);
    expect(r).toMatch(/transition:\s*opacity 1s/);
    expect(r).toMatch(/z-index:\s*2\b/);
    expect(rule('.fireworks-canvas, .show-fallback')).toMatch(/z-index:\s*4/);
    const z = (sel: string) => Number(rule(sel).match(/z-index:\s*(\d+)/)?.[1]);
    expect(z('.fireworks-dim')).toBeLessThan(z('.crowd'));
    expect(z('.crowd')).toBeLessThan(z('.fireworks-canvas, .show-fallback'));
    expect(z('.fireworks-canvas, .show-fallback')).toBeLessThan(z('.ticker'));
    expect(z('.ticker')).toBe(z('.plug'));
    expect(z('.plug')).toBeLessThan(z('.overlay'));
    expect(z('.overlay')).toBeLessThan(z('.brand-footer'));
    expect(z('.brand-footer')).toBeLessThan(z('.banner'));
    const c = rule('.crowd');
    expect(c).toMatch(/position:\s*fixed/);
    expect(c).toMatch(/pointer-events:\s*none/);
    expect(c).toMatch(/bottom:\s*var\(--bar-h\)/);
    expect(c).toMatch(/height:\s*clamp\(/);
    expect(rule('.crowd svg')).toMatch(/fill:\s*var\(--crowd\)/);
    expect(brand).toMatch(/--crowd:\s*#[0-9a-fA-F]{6}/);
    expect(rule('.brand-footer')).toMatch(/z-index:\s*7/);
  });
  it('fades fully in when active and is instant under reduced motion', () => {
    expect(rule('.fireworks-dim.is-active')).toMatch(/opacity:\s*1/);
    expect(css).toMatch(/html\[data-reduced-motion="true"\] \.fireworks-dim\s*\{[^}]*transition:\s*none/);
  });
});

describe('banner (issue 10)', () => {
  it('is a fixed, click-through pill at bottom-right using brand tokens only', () => {
    const r = rule('.banner');
    expect(r).toMatch(/position:\s*fixed/);
    expect(r).toMatch(/pointer-events:\s*none/);
    expect(r).toMatch(/right:\s*var\(--space-4\)/);
    expect(r).toMatch(/bottom:\s*calc\(var\(--footer-h\) \+ var\(--space-4\) \+ env\(safe-area-inset-bottom\)\)/);
    for (const t of ['--surface-raised', '--ink', '--border', '--radius-pill', '--text-small']) expect(r).toContain(`var(${t})`);
    expect(r).not.toMatch(/#[0-9a-f]{3,6}\b|rgb\(/i);
  });
  it('ink on the raised surface is at least 4.5:1', () => {
    expect(ratio(token('--ink'), token('--surface-raised'))).toBeGreaterThanOrEqual(4.5);
  });
  it('mobile: centred strip, and space is reserved via --banner-h', () => {
    const mobile = css.slice(css.indexOf('@media (max-width: 600px)'));
    expect(mobile).toMatch(/--banner-h:\s*[\d.]+rem/);
    expect(mobile).toMatch(/\.banner\s*\{[^}]*left:\s*0[^}]*right:\s*0[^}]*text-align:\s*center[^}]*padding-bottom:\s*env\(safe-area-inset-bottom\)/);
    expect(mobile).toMatch(/\.carousel-card\s*\{[^}]*bottom:[^;]*var\(--banner-h\)/);
    expect(mobile).toMatch(/\.carousel-controls\s*\{[^}]*bottom:[^;]*var\(--banner-h\)/);
  });
});

describe('countdown mobile layout (issue 19)', () => {
  const start = css.indexOf('@media (max-width: 600px) {');
  const mobileBlock = (() => {
    let i = css.indexOf('{', start), d = 0;
    for (let j = i; j < css.length; j++) {
      if (css[j] === '{') d++;
      if (css[j] === '}' && --d === 0) return css.slice(i + 1, j);
    }
    return '';
  })();
  const rest = css.replace(mobileBlock, '');
  const inBlock = (sel: string) => (mobileBlock.match(new RegExp(`(^|\\n)\\s*${sel.replace(/\./g, '\\.')}\\s*\\{([^}]*)\\}`)) || [])[2] || '';
  it('top-aligns the countdown on mobile', () => expect(inBlock('.countdown')).toMatch(/justify-content:\s*flex-start/));
  it('clears the ticker and the safe area', () => {
    expect(inBlock('.countdown')).toMatch(/padding-top:[^;]*env\(safe-area-inset-top\)/);
    expect(inBlock('.countdown')).toMatch(/padding-top:[^;]*var\(--ticker-h\)/);
  });
  it('leaves the base overlay centred and does not leak flex-start outside mobile', () => {
    expect(rest).toMatch(/\.overlay\s*\{[^}]*justify-content:\s*center/);
    expect(rest).not.toMatch(/\.countdown\s*\{[^}]*flex-start/);
  });
  it('does not target happy or greeting on mobile', () => expect(mobileBlock).not.toMatch(/\.(overlay|happy|greeting)[^{]*\{[^}]*flex-start/));
  it('keeps the scrim within the viewport', () => expect(inBlock('.countdown-scrim')).toMatch(/max-width:\s*100%/));
  it('keeps the compact landscape scrim padding', () => expect(css).toMatch(/max-height: 500px\) \{[^}]*\}?[\s\S]*?\.countdown-scrim \{ padding: var\(--space-3\) var\(--space-6\); \}/));
  it('uses no !important in the mobile block', () => expect(mobileBlock).not.toMatch(/!important/));
});

describe('replay styles (issue 23)', () => {
  it('declares the resting background opacity', () => {
    expect(css).toContain('--replay-bg-opacity: 0.35');
  });
});

describe('replay visibility (issue 26)', () => {
  it('lightens the resting dim but keeps the live dim at 1', () => {
    expect(css).toMatch(/--replay-bg-opacity:\s*0\.35\s*;/);
    expect(rule('.fireworks-dim.is-bg')).toMatch(/opacity:\s*var\(--replay-bg-opacity\)/);
    expect(rule('.fireworks-dim.is-active')).toMatch(/opacity:\s*1/);
  });
  it('lifts the carousel above the dim and below the canvas only when done', () => {
    const r = rule(".stage[data-replay='done'] .carousel");
    const z = Number(r.match(/z-index:\s*(\d+)/)![1]);
    const dimZ = Number(rule('.fireworks-dim').match(/z-index:\s*(\d+)/)![1]);
    const canvasZ = Number(rule('.fireworks-canvas, .show-fallback').match(/z-index:\s*(\d+)/)![1]);
    expect(z).toBeGreaterThan(dimZ);
    expect(z).toBeLessThan(canvasZ);
    expect(css).not.toMatch(/data-replay=['"](playing|message|settling|idle)['"]\]\s*\.carousel/);
  });
  it('adds no motion to the lift (reduced-motion safe)', () => {
    expect(rule(".stage[data-replay='done'] .carousel")).not.toMatch(/transition|animation/);
  });
  it('card text contrast stays AA in the light theme too', () => {
    const block = brand.slice(brand.indexOf(":root[data-theme='light']"));
    const pick = (n: string) => block.match(new RegExp(`${n}:\\s*(#[0-9a-fA-F]{6})`))![1];
    expect(ratio(pick('--ink'), pick('--surface-raised'))).toBeGreaterThanOrEqual(4.5);
  });
});
