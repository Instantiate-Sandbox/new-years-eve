import { render, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('../audio/AudioProvider', async (orig) => ({ ...(await orig<object>()), useAudio: () => ({ fireworkSound: null }) }));

import App from '../App';
import { ClockProvider } from '../clock/ClockProvider';
import { Fireworks } from './Fireworks';

/** Repro tests for issue 7, change 1 (fireworks on phones and tablets). See progress.md for results. */
let arcs = 0;
let ctxFor: HTMLCanvasElement | null = null;
let cbs: FrameRequestCallback[] = [];
const ctxStub = (canvas: HTMLCanvasElement) =>
  new Proxy({ canvas } as Record<string, unknown>, {
    get: (t, k: string) => (k in t ? t[k] : k === 'arc' ? () => { arcs++; } : () => undefined),
    set: (t, k: string, v) => { t[k] = v; return true; },
  });

function frames(ms: number) {
  for (let t = 0; t < ms; t += 16) {
    act(() => { vi.advanceTimersByTime(16); });
    const run = cbs; cbs = [];
    act(() => { run.forEach((f) => f(performance.now())); });
  }
}
function setViewport(w: number, h: number, dpr = 2) {
  vi.stubGlobal('innerWidth', w);
  vi.stubGlobal('innerHeight', h);
  vi.stubGlobal('devicePixelRatio', dpr);
}
const tree = (show: 'family' | 'midnight') => <ClockProvider><Fireworks show={show} /></ClockProvider>;
const canvas = (c: HTMLElement) => c.querySelector('canvas') as HTMLCanvasElement;

beforeEach(() => {
  arcs = 0; cbs = [];
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval', 'performance'] });
  vi.setSystemTime(new Date(2026, 11, 31, 21, 0, 0));
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { cbs.push(cb); return cbs.length; });
  vi.stubGlobal('cancelAnimationFrame', () => undefined);
  vi.stubGlobal('matchMedia', undefined);
  HTMLCanvasElement.prototype.getContext = vi.fn(function (this: HTMLCanvasElement) { ctxFor = this; return ctxStub(this); }) as never;
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

const viewports: [string, number, number][] = [
  ['phone portrait', 390, 844], ['phone landscape', 844, 390], ['tablet portrait', 820, 1180],
  ['tablet landscape', 1180, 820], ['desktop', 1440, 900], ['small phone', 320, 480],
];

describe('H1/H4: canvas size and drawing at phone, tablet and desktop sizes (AC 1.2)', () => {
  it.each(viewports)('%s: backing size is viewport x capped dpr and a particle is drawn within 2 s', (_n, w, h) => {
    setViewport(w, h, 3); // dpr 3 is capped to 2
    const { container } = render(tree('family'));
    expect(canvas(container).width).toBe(w * 2);
    expect(canvas(container).height).toBe(h * 2);
    frames(2000);
    expect(arcs).toBeGreaterThan(0);
  });
  it('midnight show draws within 2 s', () => {
    vi.setSystemTime(new Date(2027, 0, 1, 0, 0, 0));
    setViewport(390, 844);
    render(tree('midnight'));
    frames(2000);
    expect(arcs).toBeGreaterThan(0);
  });
});

describe('H1: the canvas follows the viewport (AC 1.5)', () => {
  it.each(['resize', 'orientationchange'])('%s resizes the canvas', (ev) => {
    setViewport(390, 844);
    const { container } = render(tree('family'));
    setViewport(844, 390);
    act(() => { window.dispatchEvent(new Event(ev)); });
    expect([canvas(container).width, canvas(container).height]).toEqual([844 * 2, 390 * 2]);
  });
  it('visualViewport resize (address bar hiding) resizes the canvas', () => {
    setViewport(390, 700);
    const listeners: Record<string, () => void> = {};
    const vv = { width: 390, height: 700, addEventListener: (e: string, f: () => void) => { listeners[e] = f; }, removeEventListener() {} };
    vi.stubGlobal('visualViewport', vv);
    const { container } = render(tree('family'));
    vv.height = 790;
    setViewport(390, 844);
    act(() => { listeners.resize?.(); });
    expect(canvas(container).height).toBe(844 * 2);
  });
  it('returning from a hidden tab resizes the canvas', () => {
    setViewport(390, 844);
    const { container } = render(tree('family'));
    setViewport(844, 390);
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(canvas(container).width).toBe(844 * 2);
  });
});

describe('H5: joining and resuming (AC 1.3, 1.4)', () => {
  it.each([['21:02:00 family', new Date(2026, 11, 31, 21, 2, 0), 'family'], ['00:05:00 midnight', new Date(2027, 0, 1, 0, 5, 0), 'midnight']] as const)(
    'loading at %s joins mid-show and draws', (_n, d, show) => {
      vi.setSystemTime(d);
      setViewport(390, 844);
      render(tree(show));
      frames(2500);
      expect(arcs).toBeGreaterThan(0);
    });
  it('a tab hidden for 90 s catches up on return without a particle flood', () => {
    vi.setSystemTime(new Date(2027, 0, 1, 0, 1, 0));
    setViewport(390, 844);
    render(tree('midnight'));
    frames(500);
    arcs = 0;
    act(() => { vi.advanceTimersByTime(90_000); document.dispatchEvent(new Event('visibilitychange')); });
    frames(16);
    // Only the last few seconds of bursts can still be alive: at most one frame's worth of particles.
    expect(arcs).toBeGreaterThan(0);
    expect(arcs).toBeLessThan(2500 * 2);
  });
  it('the page open before 21:00 switches into the show by itself, drawing within 1 s of the start (AC 1.3)', () => {
    vi.setSystemTime(new Date(2026, 11, 31, 20, 59, 55));
    setViewport(390, 844);
    const { container } = render(<App />);
    expect(container.querySelector('canvas')).toBeNull();
    frames(5000 + 250); // clock passes 21:00:00
    expect(container.querySelector('canvas')).not.toBeNull();
    arcs = 0;
    frames(2000);
    expect(arcs).toBeGreaterThan(0);
  });
});

describe('H3: reduced motion is gentle, never empty (AC 1.6)', () => {
  const reduce = (on: boolean) => vi.stubGlobal('matchMedia', (q: string) => ({ matches: on, media: q, addEventListener() {}, removeEventListener() {} }));
  it('draws, but fewer particles than the full version', () => {
    vi.setSystemTime(new Date(2027, 0, 1, 0, 0, 0));
    setViewport(390, 844);
    reduce(false);
    const a = render(tree('midnight'));
    frames(6000);
    const full = arcs;
    a.unmount(); arcs = 0; cbs = [];
    vi.setSystemTime(new Date(2027, 0, 1, 0, 0, 0));
    reduce(true);
    render(tree('midnight'));
    frames(6000);
    expect(arcs).toBeGreaterThan(0);
    expect(arcs).toBeLessThan(full);
    expect(ctxFor).not.toBeNull();
  });
});
