import { render, screen, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const stepSpy = vi.fn();
vi.mock('./draw', async (orig) => ({ ...(await orig<object>()), draw: () => {} }));
vi.mock('./engine', async (orig) => {
  const m = await orig<typeof import('./engine')>();
  return {
    ...m,
    createEngine: (...a: Parameters<typeof m.createEngine>) => {
      const e = m.createEngine(...a);
      return { ...e, stepTo: (t: number) => { stepSpy(t); e.stepTo(t); } };
    },
  };
});

import { ClockProvider } from '../clock/ClockProvider';
import { Fireworks } from './Fireworks';
import { MAX_LIFE_MS } from './engine';

let rafCb: FrameRequestCallback | null = null;
const cancel = vi.fn();
const onWindowEnd = vi.fn();
const onSettled = vi.fn();
const tree = () => <ClockProvider><Fireworks show="midnight" mode="replay" onWindowEnd={onWindowEnd} onSettled={onSettled} /></ClockProvider>;
/** Advance the fake clock by ms, then run one animation frame. */
const tick = (ms: number) => act(() => { vi.advanceTimersByTime(ms); rafCb?.(0); });
const lastStep = () => stepSpy.mock.calls[stepSpy.mock.calls.length - 1][0] as number;

beforeEach(() => {
  [stepSpy, cancel, onWindowEnd, onSettled].forEach((f) => f.mockClear());
  rafCb = null;
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'performance'] });
  vi.setSystemTime(new Date(2027, 0, 1, 3, 0, 0));
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { rafCb = cb; return 9; });
  vi.stubGlobal('cancelAnimationFrame', cancel);
  HTMLCanvasElement.prototype.getContext = vi.fn(() => ({})) as never;
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('Fireworks replay mode', () => {
  it('drives the engine at 8x over the last 60 s (AC2)', () => {
    render(tree());
    tick(3750);
    expect(lastStep()).toBeCloseTo(570000, -1);
    expect(onWindowEnd).not.toHaveBeenCalled();
  });
  it('calls onWindowEnd once at 7.5 s', () => {
    render(tree());
    tick(7400);
    expect(onWindowEnd).not.toHaveBeenCalled();
    tick(100);
    tick(16);
    expect(onWindowEnd).toHaveBeenCalledTimes(1);
  });
  it('keeps stepping at 1x until empty, then fades and settles once (AC4)', () => {
    const { container } = render(tree());
    tick(7500);
    tick(1000);
    expect(lastStep()).toBeCloseTo(601000, -1);
    expect(onSettled).not.toHaveBeenCalled(); // finale particles still alive
    tick(MAX_LIFE_MS + 100);
    expect(container.querySelector('canvas')).toHaveClass('fading');
    expect(onSettled).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1000); });
    expect(onSettled).toHaveBeenCalledTimes(1);
    act(() => { vi.advanceTimersByTime(5000); });
    expect(onSettled).toHaveBeenCalledTimes(1);
  });
  it('resyncs to the tail after a long hidden period without restarting (AC14)', () => {
    render(tree());
    tick(1000);
    tick(20000);
    expect(lastStep()).toBeGreaterThan(600000);
    expect(onWindowEnd).toHaveBeenCalledTimes(1);
  });
  it('cancels rAF and fires nothing after unmount', () => {
    const { unmount } = render(tree());
    tick(7600);
    unmount();
    expect(cancel).toHaveBeenCalledWith(9);
    act(() => { vi.advanceTimersByTime(20000); });
    expect(onSettled).not.toHaveBeenCalled();
  });
  it('falls back to timers when canvas is unavailable (AC13)', () => {
    HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as never;
    render(tree());
    expect(screen.getByTestId('show-fallback')).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(7500); });
    expect(onWindowEnd).toHaveBeenCalledTimes(1);
    expect(onSettled).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(MAX_LIFE_MS); });
    expect(onSettled).toHaveBeenCalledTimes(1);
  });
});
