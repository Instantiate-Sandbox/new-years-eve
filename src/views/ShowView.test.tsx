import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const stepTo = vi.fn();
vi.mock('../fireworks/engine', async (orig) => {
  const m = await orig<typeof import('../fireworks/engine')>();
  return { ...m, createEngine: (s: never) => { const e = m.createEngine(s); return { ...e, stepTo: (t: number) => { stepTo(t); e.stepTo(t); } }; } };
});
const drawSpy = vi.fn();
vi.mock('../fireworks/draw', () => ({ draw: (...a: unknown[]) => drawSpy(...a) }));

import { ClockProvider } from '../clock/ClockProvider';
import { ShowView } from './ShowView';

const fakeCtx = {} as CanvasRenderingContext2D;
let rafCb: FrameRequestCallback | null = null;

beforeEach(() => {
  stepTo.mockClear(); drawSpy.mockClear();
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  vi.setSystemTime(new Date(2027, 0, 1, 0, 7, 30));
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { rafCb = cb; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  HTMLCanvasElement.prototype.getContext = vi.fn(() => fakeCtx) as never;
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('ShowView', () => {
  it('renders a labelled canvas and joins mid-show at the offset', () => {
    render(<ClockProvider><ShowView show="midnight" /></ClockProvider>);
    expect(screen.getByLabelText(/midnight fireworks/i)).toBeInTheDocument();
    expect(stepTo.mock.calls[0][0]).toBeGreaterThanOrEqual(450000);
    expect(stepTo.mock.calls[0][0]).toBeLessThan(451000);
  });
  it('renders a fallback when canvas is unavailable', () => {
    HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as never;
    expect(() => render(<ClockProvider><ShowView show="family" /></ClockProvider>)).not.toThrow();
    expect(screen.getByTestId('show-fallback')).toBeInTheDocument();
  });
  it('passes reduced=true to draw under prefers-reduced-motion', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} }));
    render(<ClockProvider><ShowView show="midnight" /></ClockProvider>);
    rafCb!(0);
    expect(drawSpy).toHaveBeenCalled();
    expect(drawSpy.mock.calls[0][2]).toBe(true);
  });
});
