import { render, screen, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import App from './App';

const at = (...a: [number, number, number, number?, number?, number?, number?]) => {
  vi.setSystemTime(new Date(...a));
};
const view = (c: HTMLElement) => c.querySelector('[data-view]')?.getAttribute('data-view');

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as never;
});
afterEach(() => vi.useRealTimers());

describe('App routing', () => {
  const cases: [string, Date, string][] = [
    ['before', new Date(2026, 11, 31, 9), 'page'],
    ['day', new Date(2026, 11, 31, 15), 'page'],
    ['family', new Date(2026, 11, 31, 21, 1), 'family'],
    ['evening', new Date(2026, 11, 31, 22), 'page'],
    ['countdown', new Date(2026, 11, 31, 23, 45), 'countdown'],
    ['final', new Date(2026, 11, 31, 23, 59, 30), 'final'],
    ['midnight', new Date(2027, 0, 1, 0, 1), 'midnight'],
    ['happy', new Date(2027, 0, 1, 3), 'happy'],
    ['greeting', new Date(2027, 0, 2, 0, 0), 'greeting'],
  ];
  it.each(cases)('%s', (_n, d, v) => {
    vi.setSystemTime(d);
    const { container } = render(<App />);
    expect(view(container)).toBe(v);
  });

  it('renders Instantiate branding', () => {
    vi.setSystemTime(new Date(2026, 11, 31, 15));
    render(<App />);
    expect(screen.getAllByText(/Instantiate/).length).toBeGreaterThan(0);
  });

  it('countdown shows 60 then 1', () => {
    at(2026, 11, 31, 23, 59, 0, 0);
    render(<App />);
    expect(screen.getByTestId('countdown-number')).toHaveTextContent('60');
    act(() => { at(2026, 11, 31, 23, 59, 59, 600); vi.advanceTimersByTime(250); });
    expect(screen.getByTestId('countdown-number')).toHaveTextContent('1');
  });

  it('greeting only in 2030: no ticker or accordion', () => {
    vi.setSystemTime(new Date(2030, 5, 1));
    const { container } = render(<App />);
    expect(screen.getByText('Have a wonderful and safe 2027!')).toBeInTheDocument();
    expect(container.querySelector('.ticker')).toBeNull();
    expect(container.querySelector('.plug')).toBeNull();
  });

  it('family show returns to the page at 21:05', () => {
    at(2026, 11, 31, 21, 4, 59, 900);
    const { container } = render(<App />);
    expect(view(container)).toBe('family');
    act(() => { at(2026, 11, 31, 21, 5, 0, 0); vi.advanceTimersByTime(250); });
    expect(view(container)).toBe('page');
  });
});

describe('no sound feature (issue 10)', () => {
  it('renders no sound control or audio element', () => {
    const { container } = render(<App />);
    expect(screen.queryByRole('button', { name: /sound/i })).toBeNull();
    expect(container.ownerDocument.querySelector('audio')).toBeNull();
  });
});
