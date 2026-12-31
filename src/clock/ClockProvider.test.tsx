import { render, screen, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ClockProvider, useNow, useClockControl } from './ClockProvider';
import { countdownSeconds } from '../timeline';

let ctl: ReturnType<typeof useClockControl>;
function Probe() {
  const now = useNow();
  ctl = useClockControl();
  return <span data-testid="now">{now.getTime()}</span>;
}
const val = () => Number(screen.getByTestId('now').textContent);
const exact = () => ctl.getNow().getTime();
const T0 = new Date(2026, 11, 31, 12).getTime();
const adv = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

describe('ClockProvider', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 11, 31, 10)); });
  afterEach(() => vi.useRealTimers());

  it('advances with real time', () => {
    render(<ClockProvider><Probe /></ClockProvider>);
    const a = val();
    adv(1000);
    expect(val() - a).toBe(1000);
    expect(ctl.simulated).toBe(false);
    expect(ctl.rate).toBe(1);
  });
  it('simulated clock is paused until Play, then runs at 1x', () => {
    render(<ClockProvider><Probe /></ClockProvider>);
    act(() => ctl.setSimulated(new Date(T0)));
    expect(val()).toBe(T0);
    adv(5000);
    expect(val()).toBe(T0);
    act(() => ctl.play());
    adv(10000);
    expect(val()).toBe(T0 + 10000);
  });
  it('runs at 4x and 8x', () => {
    render(<ClockProvider><Probe /></ClockProvider>);
    act(() => { ctl.setSimulated(new Date(T0)); ctl.setSpeed(4); ctl.play(); });
    adv(10000);
    expect(exact()).toBe(T0 + 40000);
    act(() => ctl.setSpeed(8));
    adv(1000);
    expect(exact()).toBe(T0 + 48000);
  });
  it('changing speed mid-play continues from the current value (no jump)', () => {
    render(<ClockProvider><Probe /></ClockProvider>);
    act(() => { ctl.setSimulated(new Date(T0)); ctl.play(); });
    adv(10000);
    const before = ctl.getNow().getTime();
    act(() => ctl.setSpeed(8));
    expect(ctl.getNow().getTime()).toBe(before);
    adv(1000);
    expect(exact()).toBe(before + 8000);
  });
  it('pause freezes and a speed change while paused keeps the value', () => {
    render(<ClockProvider><Probe /></ClockProvider>);
    act(() => { ctl.setSimulated(new Date(T0)); ctl.play(); });
    adv(3000);
    act(() => ctl.pause());
    adv(5000);
    expect(exact()).toBe(T0 + 3000);
    act(() => ctl.setSpeed(3));
    adv(5000);
    expect(exact()).toBe(T0 + 3000);
    expect(ctl.rate).toBe(0);
    act(() => ctl.play());
    adv(1000);
    expect(exact()).toBe(T0 + 6000);
  });
  it('setting a new start point while playing keeps playing from there', () => {
    render(<ClockProvider><Probe /></ClockProvider>);
    act(() => { ctl.setSimulated(new Date(T0)); ctl.play(); });
    adv(2000);
    act(() => ctl.setSimulated(new Date(2027, 0, 1, 0, 0, 0)));
    adv(1000);
    expect(val()).toBe(new Date(2027, 0, 1, 0, 0, 1).getTime());
  });
  it('play at 8x across midnight crosses the boundary with no skipped second', () => {
    render(<ClockProvider><Probe /></ClockProvider>);
    act(() => { ctl.setSimulated(new Date(2026, 11, 31, 23, 59, 50)); ctl.setSpeed(8); ctl.play(); });
    const seen = new Set<number>();
    for (let i = 0; i < 40; i++) {
      adv(30);
      const n = new Date(val());
      if (n.getTime() < new Date(2027, 0, 1).getTime()) seen.add(countdownSeconds(n));
    }
    // 10 simulated seconds to midnight: every value 10..1 is shown at least once.
    for (let s = 10; s >= 1; s--) expect(seen.has(s), `second ${s}`).toBe(true);
  });
  it('exit returns to the real clock and leaves no extra timers', () => {
    const { unmount } = render(<ClockProvider><Probe /></ClockProvider>);
    act(() => { ctl.setSimulated(new Date(T0)); ctl.setSpeed(8); ctl.play(); });
    adv(100);
    act(() => ctl.setSimulated(null));
    expect(ctl.simulated).toBe(false);
    expect(ctl.rate).toBe(1);
    expect(val()).toBe(Date.now());
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
  it('visibilitychange refreshes after a clock jump', () => {
    render(<ClockProvider><Probe /></ClockProvider>);
    vi.setSystemTime(new Date(2026, 11, 31, 15));
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(val()).toBe(new Date(2026, 11, 31, 15).getTime());
  });
});
