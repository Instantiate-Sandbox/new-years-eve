import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import App from './App';
import { Accordion } from './components/Accordion';

const times: [string, Date][] = [
  ['day', new Date(2026, 11, 31, 15)],
  ['family', new Date(2026, 11, 31, 21, 1)],
  ['countdown', new Date(2026, 11, 31, 23, 59, 30)],
  ['midnight', new Date(2027, 0, 1, 0, 1)],
  ['happy', new Date(2027, 0, 1, 3)],
  ['greeting', new Date(2027, 0, 5)],
];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as never;
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('reduced motion', () => {
  it('sets data-reduced-motion and drops the accordion animation class', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} }));
    vi.setSystemTime(times[0][1]);
    const { container } = render(<App />);
    expect(document.documentElement.dataset.reducedMotion).toBe('true');
    expect(container.querySelector('.panel-anim')).toBeNull();
  });
  it('animates by default', () => {
    const { container } = render(<Accordion />);
    expect(container.querySelector('.panel-anim')).not.toBeNull();
  });
});

describe.each(times)('a11y scan: %s', (_n, d) => {
  it('has no unnamed images, svgs or buttons', () => {
    vi.setSystemTime(d);
    const { container } = render(<App />);
    container.querySelectorAll('img').forEach((i) => expect(i.getAttribute('alt')).toBeTruthy());
    container.querySelectorAll('svg[role="img"]').forEach((s) => expect(s.getAttribute('aria-label')).toBeTruthy());
    container.querySelectorAll('canvas').forEach((c) => expect(c.getAttribute('aria-label')).toBeTruthy());
    screen.queryAllByRole('button').forEach((b) => expect((b.textContent ?? '').trim() || b.getAttribute('aria-label')).toBeTruthy());
  });
});

describe('countdown', () => {
  it('big number is not a live region', () => {
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59, 30));
    render(<App />);
    expect(screen.getByTestId('countdown-number')).toHaveAttribute('aria-live', 'off');
  });
});
