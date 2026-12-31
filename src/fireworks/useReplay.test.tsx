import { render, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useReplay } from './useReplay';
import { _resetReplayMemory, hasSeenReplay } from './replay';
import type { Phase } from '../timeline';

let api: ReturnType<typeof useReplay>;
function H({ phase }: { phase: Phase }) { api = useReplay(phase); return <p data-testid="s">{api.state}</p>; }
const state = () => api.state;
const setUrl = (q: string) => window.history.replaceState(null, '', '/' + q);

beforeEach(() => {
  _resetReplayMemory(); setUrl('');
  vi.useFakeTimers();
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('useReplay', () => {
  it('plays on happy with an unset flag, and sets it', () => {
    render(<H phase="happy" />);
    expect(state()).toBe('playing');
    expect(hasSeenReplay()).toBe(true);
  });
  it('plays on greeting', () => { render(<H phase="greeting" />); expect(state()).toBe('playing'); });
  it('is done when the flag is set', () => {
    sessionStorage.setItem('nye:replay-seen', '1');
    render(<H phase="happy" />);
    expect(state()).toBe('done');
  });
  it('is done under reduced motion and writes no flag', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} }));
    render(<H phase="happy" />);
    expect(state()).toBe('done');
    expect(sessionStorage.getItem('nye:replay-seen')).toBeNull();
  });
  it.each(['before', 'day', 'family', 'evening', 'countdown', 'final', 'midnight'] as Phase[])('%s is idle', (p) => {
    render(<H phase={p} />);
    expect(state()).toBe('idle');
  });
  it('midnight -> happy skips the replay and sets the flag', () => {
    const { rerender } = render(<H phase="midnight" />);
    rerender(<H phase="happy" />);
    expect(state()).toBe('done');
    expect(hasSeenReplay()).toBe(true);
  });
  it('callbacks drive playing -> message -> done', () => {
    render(<H phase="happy" />);
    act(() => api.onWindowEnd());
    expect(state()).toBe('message');
    act(() => api.onSettled());
    expect(state()).toBe('done');
  });
  it('the 15 s safety forces done', () => {
    render(<H phase="happy" />);
    act(() => { vi.advanceTimersByTime(14900); });
    expect(state()).toBe('playing');
    act(() => { vi.advanceTimersByTime(200); });
    expect(state()).toBe('done');
  });
  it('still plays when sessionStorage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('x'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('x'); });
    render(<H phase="happy" />);
    expect(state()).toBe('playing');
  });
  it('skip goes to done and is idempotent', () => {
    render(<H phase="happy" />);
    act(() => api.skip());
    act(() => api.skip());
    expect(state()).toBe('done');
  });
  it('force is a no-op without the test param', () => {
    sessionStorage.setItem('nye:replay-seen', '1');
    render(<H phase="happy" />);
    act(() => api.force());
    expect(state()).toBe('done');
  });
  it('force re-runs with the test param, even when the flag is set', () => {
    setUrl('?test=NYE2026');
    sessionStorage.setItem('nye:replay-seen', '1');
    render(<H phase="happy" />);
    expect(state()).toBe('done');
    const r0 = api.run;
    act(() => api.force());
    expect(state()).toBe('playing');
    act(() => api.skip());
    act(() => api.force());
    expect(state()).toBe('playing');
    expect(api.run).toBe(r0 + 2);
  });
  it('force does nothing outside happy/greeting', () => {
    setUrl('?test=NYE2026');
    render(<H phase="midnight" />);
    act(() => api.force());
    expect(state()).toBe('idle');
  });
  it('replay=1 starts the replay only with the test param', () => {
    sessionStorage.setItem('nye:replay-seen', '1');
    setUrl('?replay=1');
    const a = render(<H phase="happy" />);
    expect(state()).toBe('done');
    a.unmount();
    setUrl('?test=NYE2026&replay=1');
    render(<H phase="happy" />);
    expect(state()).toBe('playing');
  });
  it('unmounting mid-playing leaves no pending timers or warnings', () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { unmount } = render(<H phase="happy" />);
    unmount();
    act(() => { vi.advanceTimersByTime(20000); });
    expect(err).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});
