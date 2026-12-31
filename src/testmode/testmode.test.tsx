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
    expect(view(container)).toBe('countdown');
    expect(screen.getByTestId('countdown-number')).toHaveTextContent('5');
    slide(new Date(2027, 0, 1, 0, 5));
    expect(view(container)).toBe('midnight');
    slide(new Date(2026, 11, 31, 12));
    expect(view(container)).toBe('page');
    expect(screen.getByRole('region', { name: 'Australian stories' })).toBeInTheDocument();
  });
  it('time is frozen in test mode', () => {
    enter();
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '23:59:55' }));
    act(() => { vi.advanceTimersByTime(3000); });
    expect(screen.getByTestId('countdown-number')).toHaveTextContent('5');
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
