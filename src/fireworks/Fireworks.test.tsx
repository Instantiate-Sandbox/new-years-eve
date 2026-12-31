import { render, screen, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const drawSpy = vi.fn();
vi.mock('./draw', () => ({ draw: (...a: unknown[]) => drawSpy(...a) }));
const play = vi.fn();
let sound: { play: typeof play } | null = null;
vi.mock('../audio/AudioProvider', () => ({ useAudio: () => ({ fireworkSound: sound }) }));

import { ClockProvider } from '../clock/ClockProvider';
import { Fireworks } from './Fireworks';
import { buildScript } from './script';
import { MIDNIGHT_SHOW_MS } from '../timeline';

let rafCb: FrameRequestCallback | null = null;
const cancel = vi.fn();
const tree = (show: 'family' | 'midnight') => <ClockProvider><Fireworks show={show} /></ClockProvider>;
const frame = () => act(() => { rafCb!(0); });

beforeEach(() => {
  drawSpy.mockClear(); play.mockClear(); cancel.mockClear();
  sound = { play };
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
  it('plays one sound per launch crossed', () => {
    render(tree('midnight'));
    act(() => { vi.advanceTimersByTime(20000); });
    frame();
    const expected = buildScript('midnight', MIDNIGHT_SHOW_MS).filter((l) => l.t - 500 <= 20000).length;
    expect(expected).toBeGreaterThan(0);
    expect(play).toHaveBeenCalledTimes(expected);
    frame();
    expect(play).toHaveBeenCalledTimes(expected);
  });
  it('does not replay sounds for launches before the join offset', () => {
    vi.setSystemTime(new Date(2027, 0, 1, 0, 7, 30));
    render(tree('midnight'));
    frame();
    expect(play.mock.calls.length).toBeLessThanOrEqual(2);
  });
  it('plays nothing when sound is off or reduced motion is on (AC11)', () => {
    sound = null;
    render(tree('midnight'));
    act(() => { vi.advanceTimersByTime(20000); });
    frame();
    expect(play).not.toHaveBeenCalled();
  });
  it('is silent under reduced motion', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} }));
    render(tree('midnight'));
    act(() => { vi.advanceTimersByTime(20000); });
    frame();
    expect(play).not.toHaveBeenCalled();
    expect(drawSpy.mock.calls[0][2]).toBe(true);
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
