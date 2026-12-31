import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Banner } from './Banner';
import App from '../App';

describe('Banner', () => {
  it('shows the exact text as a non-interactive note', () => {
    const { container } = render(<Banner />);
    const n = screen.getByRole('note');
    expect(n).toHaveTextContent(/^Happy 2027 from Instantiate$/);
    expect(container.querySelector('button, a, [tabindex]')).toBeNull();
  });
});

describe('banner by phase', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as never;
  });
  afterEach(() => { vi.useRealTimers(); window.history.replaceState({}, '', '/'); });
  it.each([
    ['before', new Date(2026, 11, 31, 9), true],
    ['day', new Date(2026, 11, 31, 15), true],
    ['evening', new Date(2026, 11, 31, 22), true],
    ['countdown', new Date(2026, 11, 31, 23, 45), true],
    ['final', new Date(2026, 11, 31, 23, 59, 30), true],
    ['happy', new Date(2027, 0, 1, 3), true],
    ['greeting', new Date(2027, 0, 5), true],
    ['family', new Date(2026, 11, 31, 21, 1), false],
    ['midnight', new Date(2027, 0, 1, 0, 1), false],
  ])('%s: banner=%s', (_n, d, on) => {
    vi.setSystemTime(d);
    render(<App />);
    expect(!!screen.queryByText('Happy 2027 from Instantiate')).toBe(on);
  });
  it('test mode: disappears in a show and returns after it', () => {
    vi.setSystemTime(new Date(2026, 11, 31, 15));
    window.history.replaceState({}, '', '/?test=NYE2026');
    render(<App />);
    const slide = (d: Date) => fireEvent.change(screen.getByLabelText('Simulated time'), { target: { value: String(d.getTime()) } });
    expect(screen.queryByText('Happy 2027 from Instantiate')).not.toBeNull();
    act(() => slide(new Date(2026, 11, 31, 21, 1)));
    expect(screen.queryByText('Happy 2027 from Instantiate')).toBeNull();
    act(() => slide(new Date(2026, 11, 31, 22)));
    expect(screen.queryByText('Happy 2027 from Instantiate')).not.toBeNull();
  });
});
