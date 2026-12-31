import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import App from './../App';

const view = (c: HTMLElement) => c.querySelector('[data-view]')?.getAttribute('data-view');

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  vi.setSystemTime(new Date(2026, 11, 31, 15));
  HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as never;
});
afterEach(() => { vi.useRealTimers(); window.history.replaceState({}, '', '/'); });

function enter(search = '?test=NYE2026') {
  window.history.replaceState({}, '', `/${search}`);
}
const slide = (d: Date) => fireEvent.change(screen.getByLabelText('Simulated time'), { target: { value: String(d.getTime()) } });

describe('test mode', () => {
  it.each(['', '?test=nope', '?test=NYE2026x', '?test=', '?test=NYE2026&test=x', '?other=NYE2026'])('%j shows no test UI and keeps the real clock (AC12)', (q) => {
    enter(q);
    const { container } = render(<App />);
    expect(screen.queryByText('TEST MODE')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Test mode' })).toBeNull();
    expect(screen.queryByLabelText('Test code')).toBeNull();
    expect(screen.queryByLabelText('Simulated time')).toBeNull();
    act(() => { vi.advanceTimersByTime(1000); });
    expect(view(container)).toBe('page');
  });
  it('?test=NYE2026 opens panel with badge and slider range', () => {
    enter();
    render(<App />);
    expect(screen.getByText('TEST MODE')).toBeInTheDocument();
    const r = screen.getByLabelText('Simulated time');
    expect(r).toHaveAttribute('min', String(new Date(2026, 11, 31, 12).getTime()));
    expect(r).toHaveAttribute('max', String(new Date(2027, 0, 1, 1).getTime()));
  });
  it('presets and slider drive the app, including backwards', () => {
    enter();
    const { container } = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '23:59:55' }));
    expect(view(container)).toBe('final');
    expect(screen.getByTestId('countdown-number')).toHaveTextContent('5');
    slide(new Date(2027, 0, 1, 0, 5));
    expect(view(container)).toBe('midnight');
    slide(new Date(2026, 11, 31, 12));
    expect(view(container)).toBe('page');
    expect(screen.getByRole('region', { name: 'Australian stories' })).toBeInTheDocument();
  });
  it('time is paused until Play, then runs at the chosen speed', () => {
    enter();
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '23:59:50' }));
    act(() => { vi.advanceTimersByTime(3000); });
    expect(screen.getByTestId('countdown-number')).toHaveTextContent('10');
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    act(() => { vi.advanceTimersByTime(2000); });
    expect(screen.getByTestId('countdown-number')).toHaveTextContent('8');
    fireEvent.click(screen.getByRole('button', { name: '4x' }));
    act(() => { vi.advanceTimersByTime(1000); });
    expect(screen.getByTestId('countdown-number')).toHaveTextContent('4');
  });
  it('shows simulated local time, speed and phase; speeds are a pressed-state group (AC 5.5)', () => {
    enter();
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '20:59:50' }));
    expect(screen.getByTestId('sim-time')).toHaveTextContent(new Date(2026, 11, 31, 20, 59, 50).toLocaleString());
    expect(screen.getByTestId('sim-phase')).toHaveTextContent('Day');
    for (const s of ['1x', '2x', '3x', '4x', '8x']) expect(screen.getByRole('button', { name: s })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '1x' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: '8x' }));
    expect(screen.getByRole('button', { name: '8x' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: '1x' })).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    act(() => { vi.advanceTimersByTime(2000); });
    expect(screen.getByTestId('sim-phase')).toHaveTextContent('Family show');
    expect(screen.getByTestId('sim-status')).toHaveTextContent('8x, playing');
  });
  it('has presets 20:59:50, 23:29:50, 23:59:50 and 00:09:50, and a collapse toggle', () => {
    enter();
    render(<App />);
    for (const p of ['20:59:50', '23:29:50', '23:59:50', '00:09:50']) expect(screen.getByRole('button', { name: p })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Hide controls' }));
    expect(screen.queryByRole('button', { name: '23:59:50' })).toBeNull();
    expect(screen.getByTestId('sim-time')).toBeInTheDocument();
  });
  it('starts at the real time clamped into the test window', () => {
    vi.setSystemTime(new Date(2026, 11, 20, 9));
    enter();
    render(<App />);
    expect(screen.getByTestId('sim-time')).toHaveTextContent(new Date(2026, 11, 31, 12).toLocaleString());
  });
  it('exit returns to the real clock', () => {
    enter();
    const { container } = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '01:00' }));
    expect(view(container)).toBe('happy');
    fireEvent.click(screen.getByRole('button', { name: 'Exit test mode' }));
    expect(screen.queryByText('TEST MODE')).toBeNull();
    act(() => { vi.advanceTimersByTime(300); });
    expect(view(container)).toBe('page');
  });
});

describe('useTestParam', () => {
  it('matches only the exact value', async () => {
    const { useTestParam } = await import('./useTestParam');
    const { renderHook } = await import('@testing-library/react');
    expect(renderHook(() => useTestParam('?test=NYE2026')).result.current).toBe(true);
    expect(renderHook(() => useTestParam('?test=nye2026')).result.current).toBe(false);
    expect(renderHook(() => useTestParam('')).result.current).toBe(false);
  });
});

describe('replay force control (issue 23)', () => {
  const canvas = (c: HTMLElement) => c.querySelector('canvas.fireworks-canvas');
  beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', () => 1);
    vi.stubGlobal('cancelAnimationFrame', () => {});
    HTMLCanvasElement.prototype.getContext = vi.fn(() => ({})) as never;
  });
  afterEach(() => vi.unstubAllGlobals());
  it('starts and re-triggers the replay even when the session flag is set', () => {
    enter();
    const { container } = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '00:10' }));
    expect(canvas(container)).toBeNull(); // flag set by the test setup
    fireEvent.click(screen.getByRole('button', { name: 'Replay fireworks' }));
    expect(canvas(container)).not.toBeNull();
    const first = canvas(container);
    fireEvent.click(screen.getByRole('button', { name: 'Replay fireworks' })); // clicking the panel does not skip
    expect(canvas(container)).not.toBeNull();
    expect(canvas(container)).not.toBe(first); // restarted
  });
  it('is disabled outside happy and greeting', () => {
    enter();
    render(<App />);
    expect(screen.getByRole('button', { name: 'Replay fireworks' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: '23:59:50' }));
    expect(screen.getByRole('button', { name: 'Replay fireworks' })).toBeDisabled();
  });
  it('replay=1 starts the replay on load with the test param', () => {
    enter('?test=NYE2026&replay=1');
    vi.setSystemTime(new Date(2027, 0, 1, 0, 10));
    const { container } = render(<App />);
    expect(canvas(container)).not.toBeNull();
  });
  it('replay=1 does nothing without the test param', () => {
    enter('?replay=1');
    vi.setSystemTime(new Date(2027, 0, 1, 0, 10));
    const { container } = render(<App />);
    expect(canvas(container)).toBeNull();
    expect(screen.queryByText('TEST MODE')).toBeNull();
  });
});
