import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import App from './../App';

const view = (c: HTMLElement) => c.querySelector('[data-view]')?.getAttribute('data-view');

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  vi.setSystemTime(new Date(2026, 11, 31, 15));
  HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as never;
});
afterEach(() => vi.useRealTimers());

function enter(code: string) {
  fireEvent.click(screen.getByRole('button', { name: 'Test mode' }));
  fireEvent.change(screen.getByLabelText('Test code'), { target: { value: code } });
  fireEvent.click(screen.getByRole('button', { name: 'Enter' }));
}
const slide = (d: Date) => fireEvent.change(screen.getByLabelText('Simulated time'), { target: { value: String(d.getTime()) } });

describe('test mode', () => {
  it('wrong code errors and shows no badge', () => {
    render(<App />);
    enter('nope');
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText('TEST MODE')).toBeNull();
  });
  it('correct code opens panel with badge and slider range', () => {
    render(<App />);
    enter('NYE2026');
    expect(screen.getByText('TEST MODE')).toBeInTheDocument();
    const r = screen.getByLabelText('Simulated time');
    expect(r).toHaveAttribute('min', String(new Date(2026, 11, 31, 12).getTime()));
    expect(r).toHaveAttribute('max', String(new Date(2027, 0, 1, 1).getTime()));
  });
  it('presets and slider drive the app, including backwards', () => {
    const { container } = render(<App />);
    enter('NYE2026');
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
    render(<App />);
    enter('NYE2026');
    fireEvent.click(screen.getByRole('button', { name: '23:59:55' }));
    act(() => { vi.advanceTimersByTime(3000); });
    expect(screen.getByTestId('countdown-number')).toHaveTextContent('5');
  });
  it('exit returns to the real clock', () => {
    const { container } = render(<App />);
    enter('NYE2026');
    fireEvent.click(screen.getByRole('button', { name: '01:00' }));
    expect(view(container)).toBe('happy');
    fireEvent.click(screen.getByRole('button', { name: 'Exit test mode' }));
    expect(screen.queryByText('TEST MODE')).toBeNull();
    act(() => { vi.advanceTimersByTime(300); });
    expect(view(container)).toBe('page');
  });
});
