import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { DimOverlay } from './DimOverlay';
import App from '../App';

describe('DimOverlay', () => {
  it('is aria-hidden and marked active when active', () => {
    const { container } = render(<DimOverlay active />);
    const el = container.querySelector('.fireworks-dim.is-active');
    expect(el).toHaveAttribute('aria-hidden', 'true');
  });
  it('stays mounted but not active when inactive', () => {
    const { container } = render(<DimOverlay active={false} />);
    expect(container.querySelector('.fireworks-dim')).not.toBeNull();
    expect(container.querySelector('.is-active')).toBeNull();
  });
});

describe('dim overlay by phase', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as never;
  });
  afterEach(() => vi.useRealTimers());
  it.each([
    ['family', new Date(2026, 11, 31, 21, 1), true],
    ['midnight', new Date(2027, 0, 1, 0, 1), true],
    ['day', new Date(2026, 11, 31, 15), false],
    ['countdown', new Date(2026, 11, 31, 23, 45), false],
    ['final', new Date(2026, 11, 31, 23, 59, 30), false],
    ['happy', new Date(2027, 0, 1, 3), false],
    ['greeting', new Date(2027, 0, 5), false],
  ])('%s: active=%s', (_n, d, on) => {
    vi.setSystemTime(d);
    const { container } = render(<App />);
    expect(!!container.querySelector('.fireworks-dim.is-active')).toBe(on);
    expect(screen.queryByText('nonexistent')).toBeNull();
  });
});
