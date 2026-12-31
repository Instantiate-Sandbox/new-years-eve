import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import App from '../App';

const at = (d: Date) => vi.setSystemTime(d);
const phases: [string, Date][] = [
  ['before', new Date(2026, 11, 31, 9)],
  ['day', new Date(2026, 11, 31, 15)],
  ['family', new Date(2026, 11, 31, 21, 1)],
  ['evening', new Date(2026, 11, 31, 22)],
  ['countdown', new Date(2026, 11, 31, 23, 59, 30)],
  ['midnight', new Date(2027, 0, 1, 0, 1)],
  ['happy', new Date(2027, 0, 1, 3)],
  ['greeting', new Date(2027, 0, 5)],
];
const canvas = (c: HTMLElement) => c.querySelector('canvas.fireworks-canvas');

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  HTMLCanvasElement.prototype.getContext = vi.fn(() => ({})) as never;
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => {});
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('Stage in every phase (AC1)', () => {
  it.each(phases)('%s shows the carousel on panel 1', (_n, d) => {
    at(d);
    const { container } = render(<App />);
    expect(screen.getByRole('region', { name: 'Australian stories' })).toBeInTheDocument();
    expect(container.querySelector('[data-active="true"]')).toHaveAttribute('aria-label', expect.stringMatching(/^1 of /));
  });
  it('keeps the SoundButton during a show', () => {
    vi.stubGlobal('AudioContext', vi.fn());
    at(new Date(2026, 11, 31, 21, 1));
    render(<App />);
    expect(screen.getByRole('button', { name: /turn on sound/i })).toBeInTheDocument();
  });
  it('countdown overlay still shows the number', () => {
    at(new Date(2026, 11, 31, 23, 59, 30));
    render(<App />);
    expect(screen.getByTestId('countdown-number')).toBeInTheDocument();
  });
});

describe('Fireworks windows (AC8)', () => {
  it('family window mounts a subdued canvas', () => {
    at(new Date(2026, 11, 31, 21, 0, 30));
    const { container } = render(<App />);
    expect(canvas(container)).toHaveAttribute('data-intensity', 'subdued');
  });
  it('midnight window mounts a full canvas', () => {
    at(new Date(2027, 0, 1, 0, 0, 30));
    const { container } = render(<App />);
    expect(canvas(container)).toHaveAttribute('data-intensity', 'full');
  });
  it.each([
    ['20:59:00', new Date(2026, 11, 31, 20, 59)],
    ['21:05:00', new Date(2026, 11, 31, 21, 5, 0)],
    ['00:10:00', new Date(2027, 0, 1, 0, 10, 0)],
    ['day', new Date(2026, 11, 31, 15)],
  ])('no canvas at %s', (_n, d) => {
    at(d);
    const { container } = render(<App />);
    expect(canvas(container)).toBeNull();
  });
});
