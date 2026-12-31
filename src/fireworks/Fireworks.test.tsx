import { render, screen, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const drawSpy = vi.fn();
vi.mock('./draw', async (orig) => ({ ...(await orig<object>()), draw: (...a: unknown[]) => drawSpy(...a) }));

import { ClockProvider } from '../clock/ClockProvider';
import { Fireworks } from './Fireworks';

let rafCb: FrameRequestCallback | null = null;
const cancel = vi.fn();
const tree = (show: 'family' | 'midnight') => <ClockProvider><Fireworks show={show} /></ClockProvider>;
const frame = () => act(() => { rafCb!(0); });

beforeEach(() => {
  drawSpy.mockClear(); cancel.mockClear();
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval', 'performance'] });
  vi.setSystemTime(new Date(2027, 0, 1, 0, 0, 0));
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { rafCb = cb; return 7; });
  vi.stubGlobal('cancelAnimationFrame', cancel);
  HTMLCanvasElement.prototype.getContext = vi.fn(() => ({})) as never;
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('Fireworks overlay', () => {
  it('sets intensity by show (AC8)', () => {
    const { container, rerender } = render(tree('midnight'));
    expect(container.querySelector('canvas')).toHaveAttribute('data-intensity', 'full');
    expect(container.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true');
    rerender(tree('family'));
    expect(container.querySelector('canvas')).toHaveAttribute('data-intensity', 'subdued');
  });
  it('keeps the same canvas element as time advances (AC9)', () => {
    const { container } = render(tree('midnight'));
    const c = container.querySelector('canvas');
    act(() => { vi.advanceTimersByTime(2000); });
    expect(container.querySelector('canvas')).toBe(c);
  });
  it('draws every frame with the reduced-motion flag', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} }));
    render(tree('midnight'));
    act(() => { vi.advanceTimersByTime(20000); });
    frame();
    expect(drawSpy.mock.calls[0][2]).toBe(true);
  });
  it('passes the engine shells to draw', () => {
    render(tree('midnight'));
    act(() => { vi.advanceTimersByTime(20000); });
    frame();
    expect(Array.isArray(drawSpy.mock.calls[0][4])).toBe(true);
  });
  it('cancels the animation frame on unmount', () => {
    const { unmount } = render(tree('midnight'));
    unmount();
    expect(cancel).toHaveBeenCalledWith(7);
  });
  it('renders a fallback when canvas is unavailable', () => {
    HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as never;
    expect(() => render(tree('family'))).not.toThrow();
    expect(screen.getByTestId('show-fallback')).toBeInTheDocument();
  });
});
