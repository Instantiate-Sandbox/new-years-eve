import { render, screen, fireEvent, act } from '@testing-library/react';
import { axe } from 'jest-axe';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Carousel } from './Carousel';
import { panels } from '../content/panels';

const N = panels.length;
const active = (c: HTMLElement) => c.querySelector('[data-active="true"]')!.getAttribute('data-panel');
const id = (i: number) => panels[(i + N) % N].id;
const reduce = () => vi.stubGlobal('matchMedia', (q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} }));

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('Carousel navigation (AC4)', () => {
  it('shows the first panel on mount', () => {
    const { container } = render(<Carousel />);
    expect(active(container)).toBe(id(0));
  });
  it('Next/Previous buttons wrap at both ends', () => {
    const { container } = render(<Carousel />);
    fireEvent.click(screen.getByRole('button', { name: 'Previous panel' }));
    expect(active(container)).toBe(id(-1));
    fireEvent.click(screen.getByRole('button', { name: 'Next panel' }));
    expect(active(container)).toBe(id(0));
    fireEvent.click(screen.getByRole('button', { name: 'Next panel' }));
    expect(active(container)).toBe(id(1));
  });
  it('arrow keys navigate', () => {
    const { container } = render(<Carousel />);
    fireEvent.keyDown(container.firstElementChild!, { key: 'ArrowRight' });
    expect(active(container)).toBe(id(1));
    fireEvent.keyDown(container.firstElementChild!, { key: 'ArrowLeft' });
    fireEvent.keyDown(container.firstElementChild!, { key: 'ArrowLeft' });
    expect(active(container)).toBe(id(-1));
  });
  it('arrow keys inside form inputs are ignored', () => {
    const { container } = render(<><input aria-label="x" /><Carousel /></>);
    fireEvent.keyDown(screen.getByLabelText('x'), { key: 'ArrowRight' });
    expect(active(container)).toBe(id(0));
  });
  it('swipes beyond 50px, ignores small moves', () => {
    const { container } = render(<Carousel />);
    const root = container.firstElementChild!;
    const swipe = (a: number, b: number) => {
      fireEvent.touchStart(root, { touches: [{ clientX: a }] });
      fireEvent.touchEnd(root, { changedTouches: [{ clientX: b }] });
    };
    swipe(200, 100);
    expect(active(container)).toBe(id(1));
    swipe(100, 200);
    expect(active(container)).toBe(id(0));
    swipe(100, 130);
    expect(active(container)).toBe(id(0));
  });
  it('dots jump to a panel', () => {
    const { container } = render(<Carousel />);
    fireEvent.click(screen.getByRole('button', { name: 'Go to panel 4' }));
    expect(active(container)).toBe(id(3));
  });
});

describe('Carousel auto-advance (AC5, AC6)', () => {
  it('advances after 15 s with a fade, and loops', () => {
    const { container } = render(<Carousel />);
    act(() => { vi.advanceTimersByTime(15000); });
    expect(active(container)).toBe(id(1));
    expect(container.querySelector('.is-active')).toHaveClass('fade');
    for (let k = 1; k < N; k++) act(() => { vi.advanceTimersByTime(15000); });
    expect(active(container)).toBe(id(0));
  });
  it('stops after any manual input', () => {
    const { container } = render(<Carousel />);
    fireEvent.click(screen.getByRole('button', { name: 'Next panel' }));
    expect(container.querySelector('.is-active')).toHaveClass('slide');
    act(() => { vi.advanceTimersByTime(60000); });
    expect(active(container)).toBe(id(1));
  });
  it('pause and play control the timer', () => {
    const { container } = render(<Carousel />);
    fireEvent.click(screen.getByRole('button', { name: 'Pause auto-advance' }));
    act(() => { vi.advanceTimersByTime(30000); });
    expect(active(container)).toBe(id(0));
    fireEvent.click(screen.getByRole('button', { name: 'Play auto-advance' }));
    act(() => { vi.advanceTimersByTime(15000); });
    expect(active(container)).toBe(id(1));
  });
  it('reduced motion: fade only, auto-advance still works', () => {
    reduce();
    const { container } = render(<Carousel />);
    expect(container.firstElementChild).toHaveClass('is-reduced');
    fireEvent.click(screen.getByRole('button', { name: 'Next panel' }));
    expect(container.querySelector('.slide')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Play auto-advance' }));
    act(() => { vi.advanceTimersByTime(15000); });
    expect(active(container)).toBe(id(2));
  });
  it('honours a custom interval and a single panel', () => {
    const { container } = render(<Carousel panels={[panels[0]]} autoAdvanceMs={1000} />);
    act(() => { vi.advanceTimersByTime(5000); });
    expect(active(container)).toBe(id(0));
  });
});

describe('Carousel semantics (AC7)', () => {
  it('has carousel roles and labels', () => {
    const { container } = render(<Carousel />);
    const root = screen.getByRole('region', { name: 'Australian stories' });
    expect(root).toHaveAttribute('aria-roledescription', 'carousel');
    const slides = container.querySelectorAll('[aria-roledescription="slide"]');
    expect(slides).toHaveLength(N);
    expect(slides[0]).toHaveAttribute('role', 'group');
    expect(slides[0]).toHaveAttribute('aria-label', `1 of ${N}`);
    expect(slides[0]).toHaveAttribute('aria-hidden', 'false');
    expect(slides[1]).toHaveAttribute('aria-hidden', 'true');
    expect(slides[1]).toHaveAttribute('inert');
  });
  it('has no axe violations', async () => {
    vi.useRealTimers();
    const { container } = render(<Carousel />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Carousel content', () => {
  it('keeps text when an image errors', () => {
    const { container } = render(<Carousel />);
    const img = container.querySelector('img')!;
    fireEvent.error(img);
    expect(container.querySelector(`[data-panel="${id(0)}"] img`)).toBeNull();
    expect(screen.getByRole('heading', { name: panels[0].title, hidden: false })).toBeInTheDocument();
  });
  it('loads the first image eagerly and the rest lazily', () => {
    const { container } = render(<Carousel />);
    const imgs = container.querySelectorAll('img');
    expect(imgs[0]).toHaveAttribute('loading', 'eager');
    expect(imgs[1]).toHaveAttribute('loading', 'lazy');
    expect(imgs[1]).toHaveAttribute('decoding', 'async');
  });
  it('safe source links and supplied-story label', () => {
    const { container } = render(<Carousel />);
    const link = container.querySelector('a')!;
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link.getAttribute('href')).toMatch(/^https:\/\/en\.wikipedia\.org\/wiki\//);
    expect(screen.getAllByText('Supplied story').length).toBeGreaterThan(0);
  });
  it('renders children as an overlay', () => {
    render(<Carousel><div data-testid="ov" /></Carousel>);
    expect(screen.getByTestId('ov')).toBeInTheDocument();
  });
});
