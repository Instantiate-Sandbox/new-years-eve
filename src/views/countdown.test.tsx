import { render, screen, act, within } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import App from '../App';

const view = (c: HTMLElement) => c.querySelector('[data-view]')?.getAttribute('data-view');
const at = (...a: [number, number, number, number?, number?, number?, number?]) => vi.setSystemTime(new Date(...a));
const adv = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as never;
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

const viewports: [string, number, number][] = [['phone portrait', 390, 844], ['phone landscape', 844, 390], ['tablet portrait', 820, 1180], ['desktop', 1440, 900]];

describe.each(viewports)('hero countdown at %s (AC 3.1)', (_n, w, h) => {
  beforeEach(() => { vi.stubGlobal('innerWidth', w); vi.stubGlobal('innerHeight', h); });
  it.each([[23, 30, 0], [23, 45, 0], [23, 58, 59]])('at %i:%i:%i it is the first, centred element with scaled digits', (hh, mm, ss) => {
    at(2026, 11, 31, hh, mm, ss);
    const { container } = render(<App />);
    expect(view(container)).toBe('countdown');
    const stage = container.querySelector('.stage')!;
    const hero = screen.getByTestId('countdown-hero');
    expect(stage.firstElementChild).toBe(hero);
    expect(hero).toHaveClass('overlay', 'countdown');
    expect(screen.getByTestId('countdown-hms').querySelectorAll('.countdown-digits')).toHaveLength(3);
  });
});

describe('hero countdown content', () => {
  it('shows hours, minutes and seconds to midnight, ticking each second', () => {
    at(2026, 11, 31, 23, 30, 0);
    render(<App />);
    const digits = () => [...screen.getByTestId('countdown-hms').querySelectorAll('.countdown-digits')].map((e) => e.textContent).join(':');
    expect(digits()).toBe('00:30:00');
    adv(1000);
    expect(digits()).toBe('00:29:59');
    at(2026, 11, 31, 23, 58, 58);
    adv(250);
    expect(digits()).toBe('00:01:02');
  });
  it('labels the units and shows the visitor zone from the device clock (AC 4.3)', () => {
    at(2026, 11, 31, 23, 40);
    render(<App />);
    for (const l of ['hours', 'minutes', 'seconds']) expect(screen.getByText(l)).toBeInTheDocument();
    expect(screen.getByTestId('countdown-zone')).toHaveTextContent(`Your time: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`);
  });
  it('has an accessible name and a throttled live region (AC 3.4)', () => {
    at(2026, 11, 31, 23, 40, 0);
    const { container } = render(<App />);
    expect(screen.getByRole('region', { name: 'Countdown to midnight' })).toBeInTheDocument();
    const live = () => container.querySelector('.countdown [role="status"]')!.textContent;
    let changes = 0;
    let last = live();
    for (let i = 0; i < 40; i++) { adv(1000); if (live() !== last) { changes++; last = live(); } }
    expect(changes).toBeLessThanOrEqual(1);
    expect(container.querySelector('[data-testid="countdown-hms"]')).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('final minute (AC 3.2)', () => {
  it('shows 60 at 23:59:00 and 1 at 23:59:59, then the midnight show starts', () => {
    at(2026, 11, 31, 23, 59, 0, 0);
    const { container } = render(<App />);
    expect(view(container)).toBe('final');
    expect(screen.getByTestId('countdown-number')).toHaveTextContent('60');
    expect(screen.getByRole('region', { name: 'Final minute to midnight' })).toBeInTheDocument();
    at(2026, 11, 31, 23, 59, 59, 600);
    adv(250);
    expect(screen.getByTestId('countdown-number')).toHaveTextContent('1');
    at(2027, 0, 1, 0, 0, 0, 0);
    adv(250);
    expect(view(container)).toBe('midnight');
    expect(container.querySelector('canvas, [data-testid="show-fallback"]')).not.toBeNull();
  });
  it('shows the zone small beside the number', () => {
    at(2026, 11, 31, 23, 59, 10);
    render(<App />);
    expect(screen.getByText(/^Your time: /)).toBeInTheDocument();
  });
});

describe('hero countdown message (issue 19)', () => {
  const TXT = 'Stick around for the fireworks';
  it.each([[23, 30, 0], [23, 45, 0], [23, 58, 59]])('shows the message at %i:%i:%i, readable by assistive tech', (hh, mm, ss) => {
    at(2026, 11, 31, hh, mm, ss);
    render(<App />);
    expect(within(screen.getByTestId('countdown-hero')).getByText(TXT)).toBeInTheDocument();
    const cta = screen.getByTestId('countdown-cta');
    expect(cta).not.toHaveAttribute('aria-hidden');
    expect(cta.closest('[aria-hidden="true"]')).toBeNull();
    expect(screen.getByTestId('countdown-zone')).toHaveTextContent('Your time:');
    expect(screen.getByTestId('countdown-hms').querySelectorAll('.countdown-digits')).toHaveLength(3);
  });
  it('keeps the live region unchanged', () => {
    at(2026, 11, 31, 23, 30, 0);
    const { container } = render(<App />);
    expect(container.querySelector('[role="status"]')).toHaveTextContent(/^30 minutes until midnight$/);
  });
  it.each([[23, 59, 55], [0, 0, 5]])('is absent at %i:%i:%i', (hh, mm, ss) => {
    at(hh === 0 ? 2027 : 2026, hh === 0 ? 0 : 11, hh === 0 ? 1 : 31, hh, mm, ss);
    render(<App />);
    expect(screen.queryByText(TXT)).toBeNull();
  });
});
