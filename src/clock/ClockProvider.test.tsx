import { render, screen, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ClockProvider, useNow, useClockControl } from './ClockProvider';

function Probe() {
  const now = useNow();
  const { override, setOverride } = useClockControl();
  return (
    <div>
      <span data-testid="now">{now.getTime()}</span>
      <span data-testid="ov">{override ? 'on' : 'off'}</span>
      <button onClick={() => setOverride(new Date(2026, 11, 31, 12))}>set</button>
      <button onClick={() => setOverride(null)}>clear</button>
    </div>
  );
}
const val = () => Number(screen.getByTestId('now').textContent);

describe('ClockProvider', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 11, 31, 10)); });
  afterEach(() => vi.useRealTimers());

  it('advances with real time', () => {
    render(<ClockProvider><Probe /></ClockProvider>);
    const a = val();
    act(() => { vi.advanceTimersByTime(1000); });
    expect(val() - a).toBe(1000);
  });
  it('override pins now; clearing returns to real time', () => {
    render(<ClockProvider><Probe /></ClockProvider>);
    act(() => { screen.getByText('set').click(); });
    const pinned = new Date(2026, 11, 31, 12).getTime();
    expect(val()).toBe(pinned);
    act(() => { vi.advanceTimersByTime(5000); });
    expect(val()).toBe(pinned);
    act(() => { screen.getByText('clear').click(); });
    expect(screen.getByTestId('ov')).toHaveTextContent('off');
    expect(val()).toBe(Date.now());
  });
  it('visibilitychange refreshes after a clock jump', () => {
    render(<ClockProvider><Probe /></ClockProvider>);
    vi.setSystemTime(new Date(2026, 11, 31, 15));
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(val()).toBe(new Date(2026, 11, 31, 15).getTime());
  });
});
