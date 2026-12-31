import { render, screen, act, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { axe } from 'jest-axe';
import App from './App';
import { _resetReplayMemory, hasSeenReplay } from './fireworks/replay';
import { MAX_LIFE_MS } from './fireworks/engine';

let rafCb: FrameRequestCallback | null = null;
vi.mock('./fireworks/draw', async (orig) => ({ ...(await orig<object>()), draw: () => {} }));
const tick = (ms: number) => act(() => { vi.advanceTimersByTime(ms); rafCb?.(0); });
const canvas = (c: HTMLElement) => c.querySelector('canvas.fireworks-canvas');
const heading = () => screen.queryByRole('heading', { name: /Happy New Year/ });
const dim = (c: HTMLElement) => c.querySelector('.fireworks-dim')!;

beforeEach(() => {
  _resetReplayMemory(); // setup marks the session as replayed; these tests want a fresh visitor
  rafCb = null;
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'performance'] });
  vi.setSystemTime(new Date(2027, 0, 1, 3, 0, 0));
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { rafCb = cb; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => { rafCb = null; });
  HTMLCanvasElement.prototype.getContext = vi.fn(() => ({})) as never;
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); window.history.replaceState(null, '', '/'); });

describe('replay on visit', () => {
  it('plays: canvas, dim and skip status; no message yet (AC1, AC3, AC12)', () => {
    const { container } = render(<App />);
    expect(canvas(container)).not.toBeNull();
    expect(heading()).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('Press any key to skip');
    expect(container.querySelector('.stage')).toHaveAttribute('data-replay', 'playing');
    expect(dim(container)).toHaveClass('is-active');
    expect(dim(container)).not.toHaveClass('is-bg');
    expect(container.querySelector('.stage .carousel')).not.toBeNull(); // lift rule keys on data-replay=done only
  });
  it('shows the message after 7.5 s, then settles to the 90% background (AC3-5)', () => {
    const { container } = render(<App />);
    tick(7600);
    expect(heading()).not.toBeNull();
    expect(canvas(container)).not.toBeNull();
    expect(dim(container)).not.toHaveClass('is-bg'); // particles still live
    tick(MAX_LIFE_MS + 100);
    act(() => { vi.advanceTimersByTime(1100); });
    expect(canvas(container)).toBeNull();
    expect(container.querySelector('.stage')).toHaveAttribute('data-replay', 'done');
    expect(dim(container)).toHaveClass('is-bg');
    const carousel = container.querySelector('.stage .carousel')!;
    expect(carousel).not.toBeNull();
    for (let n: HTMLElement | null = carousel as HTMLElement; n; n = n.parentElement) expect(n.style.pointerEvents).not.toBe('none');
    const before = container.querySelector('[data-active="true"]')!.getAttribute('aria-label');
    fireEvent.click(screen.getAllByRole('button', { name: /next/i })[0]);
    expect(container.querySelector('[data-active="true"]')!.getAttribute('aria-label')).not.toBe(before);
    expect(screen.queryByRole('status')).toBeNull();
    expect(hasSeenReplay()).toBe(true);
  });
  it('keeps the carousel mounted and cycling (AC6)', () => {
    const { container } = render(<App />);
    const el = container.querySelector('.carousel');
    const active = () => container.querySelector('[data-active="true"]')!.getAttribute('aria-label');
    const first = active();
    tick(20000);
    expect(container.querySelector('.carousel')).toBe(el);
    expect(active()).not.toBe(first);
  });
  it('skips on a key press, once (AC10)', async () => {
    const { container } = render(<App />);
    fireEvent.keyDown(window, { key: 'a' });
    expect(heading()).not.toBeNull();
    expect(canvas(container)).toBeNull();
    expect(screen.queryByRole('status')).toBeNull();
    expect(dim(container)).toHaveClass('is-bg');
    expect(hasSeenReplay()).toBe(true);
    fireEvent.keyDown(window, { key: 'b' }); // no listener left, nothing throws
    expect(container.querySelector('.stage')).toHaveAttribute('data-replay', 'done');
  });
  it('skips on click and on tap', () => {
    const a = render(<App />);
    fireEvent.click(document.body);
    expect(canvas(a.container)).toBeNull();
    a.unmount(); _resetReplayMemory();
    const b = render(<App />);
    fireEvent.pointerDown(document.body);
    expect(canvas(b.container)).toBeNull();
  });
  it('does not preventDefault on skip', () => {
    render(<App />);
    const ev = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true, bubbles: true });
    window.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(false);
  });
  it('does not replay on reload in the same session (AC7)', () => {
    const a = render(<App />);
    a.unmount();
    const { container } = render(<App />);
    expect(canvas(container)).toBeNull();
    expect(heading()).not.toBeNull();
    expect(dim(container)).toHaveClass('is-bg');
  });
  it('reduced motion: no canvas, message and 90% background (AC11)', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} }));
    const { container } = render(<App />);
    expect(canvas(container)).toBeNull();
    expect(heading()).not.toBeNull();
    expect(dim(container)).toHaveClass('is-bg');
  });
  it('canvas fallback still reaches done (AC13)', () => {
    HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as never;
    const { container } = render(<App />);
    expect(screen.getByTestId('show-fallback')).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(7500 + MAX_LIFE_MS + 10); });
    expect(container.querySelector('.stage')).toHaveAttribute('data-replay', 'done');
    expect(heading()).not.toBeNull();
  });
  it('does not replay before the show is over (AC8)', () => {
    vi.setSystemTime(new Date(2027, 0, 1, 0, 5));
    const { container } = render(<App />);
    expect(container.querySelector('.stage')).toHaveAttribute('data-replay', 'idle');
    expect(screen.queryByRole('status')).toBeNull();
  });
  it('the 15 s safety forces done', () => {
    const { container } = render(<App />);
    act(() => { vi.advanceTimersByTime(15100); });
    expect(container.querySelector('.stage')).toHaveAttribute('data-replay', 'done');
    expect(canvas(container)).toBeNull();
  });
});

describe('replay a11y (jest-axe)', () => {
  it.each([['playing', 0], ['message', 7600], ['done', 15100]])('no violations while %s', async (_n, ms) => {
    vi.useRealTimers(); vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'performance'] });
    vi.setSystemTime(new Date(2027, 0, 1, 3, 0, 0));
    const { container } = render(<App />);
    if (ms) act(() => { vi.advanceTimersByTime(ms); });
    vi.useRealTimers();
    expect(await axe(container)).toHaveNoViolations();
  });
});
