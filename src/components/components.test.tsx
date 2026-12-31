import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ClockProvider } from '../clock/ClockProvider';
import { Ticker, formatHMS } from './Ticker';
import { Accordion } from './Accordion';
import { Plug } from './Plug';
import { screens } from '../content/screens';

describe('formatHMS', () => {
  it('formats', () => expect(formatHMS(5 * 3600000 + 12 * 60000 + 44000)).toBe('05:12:44'));
});

describe('Ticker', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 11, 31, 18, 47, 16)); });
  afterEach(() => vi.useRealTimers());
  it('ticks visibly each second but the live region only each minute', () => {
    const { container } = render(<ClockProvider><Ticker /></ClockProvider>);
    const vis = () => container.querySelector('.ticker-time')!.textContent;
    const live = () => container.querySelector('[aria-live]')!.textContent;
    const v0 = vis(), l0 = live();
    act(() => { vi.advanceTimersByTime(1000); });
    expect(vis()).not.toBe(v0);
    expect(live()).toBe(l0);
    act(() => { vi.advanceTimersByTime(60000); });
    expect(live()).not.toBe(l0);
  });
  it('visible time is aria-hidden', () => {
    const { container } = render(<ClockProvider><Ticker /></ClockProvider>);
    expect(container.querySelector('.ticker-time')).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('Accordion', () => {
  it('has 10 screens', () => expect(screens).toHaveLength(10));
  it('buttons, aria, single open', async () => {
    const user = userEvent.setup();
    render(<Accordion />);
    const btns = screen.getAllByRole('button');
    expect(btns).toHaveLength(10);
    btns.forEach((b) => expect(b).toHaveAttribute('aria-controls'));
    expect(btns[0]).toHaveAttribute('aria-expanded', 'true');
    await user.click(btns[3]);
    expect(btns[3]).toHaveAttribute('aria-expanded', 'true');
    expect(btns[0]).toHaveAttribute('aria-expanded', 'false');
    btns[5].focus();
    await user.keyboard('{Enter}');
    expect(btns[5]).toHaveAttribute('aria-expanded', 'true');
    btns[7].focus();
    await user.keyboard(' ');
    expect(btns[7]).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('button', { expanded: true })).toHaveLength(1);
  });
  it('every art has an accessible name', () => {
    const { container } = render(<Accordion />);
    const arts = container.querySelectorAll('svg.art');
    expect(arts).toHaveLength(10);
    arts.forEach((a) => expect(a.getAttribute('aria-label')).toBeTruthy());
  });
});

describe('Plug', () => {
  it('has safe link', () => {
    render(<Plug />);
    const a = screen.getByRole('link', { name: /instantiate\.com\.au/ });
    expect(a).toHaveAttribute('href', 'https://instantiate.com.au');
    expect(a).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
