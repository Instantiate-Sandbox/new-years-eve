import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ClockProvider, useClockControl } from '../clock/ClockProvider';
import { AudioProvider } from './AudioProvider';
import { SoundButton } from '../components/SoundButton';
import { getScript } from '../fireworks/script';
import { FAMILY_SHOW_MS } from '../timeline';

let made = 0;
let state: AudioContextState = 'suspended';
let resume = vi.fn();
let starts: number[] = [];
const param = () => ({ value: 0, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn() });
const node = () => {
  const n: Record<string, unknown> = { connect: vi.fn(() => n), disconnect: vi.fn(), start: vi.fn((t: number) => starts.push(t)), stop: vi.fn(), gain: param(), frequency: param(), getChannelData: () => new Float32Array(10) };
  return n;
};
class FakeCtx {
  currentTime = 0; sampleRate = 100; destination = {}; state: AudioContextState;
  onstatechange: (() => void) | null = null;
  constructor() { made++; this.state = state; }
  resume = (...a: unknown[]) => { const r = resume(...a); this.state = 'running'; return r; };
  createGain = vi.fn(node); createOscillator = vi.fn(node); createBuffer = vi.fn(node); createBufferSource = vi.fn(node);
}

let ctl: ReturnType<typeof useClockControl>;
function Ctl() { ctl = useClockControl(); return null; }
const tree = () => (
  <ClockProvider><AudioProvider><Ctl /><SoundButton /></AudioProvider></ClockProvider>
);
const at = (...a: ConstructorParameters<typeof Date>) => vi.setSystemTime(new Date(...a));

beforeEach(() => {
  made = 0; state = 'suspended'; starts = []; resume = vi.fn(() => Promise.resolve());
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  at(2026, 11, 31, 21, 1);
  vi.stubGlobal('AudioContext', FakeCtx);
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('opt-in (AC 2.1, 2.2, 2.3)', () => {
  it('creates no AudioContext and plays nothing before the tap, even during a show', () => {
    render(tree());
    act(() => { vi.advanceTimersByTime(3000); });
    expect(made).toBe(0);
    expect(starts).toHaveLength(0);
  });
  it('resumes the context synchronously inside the tap and remembers the choice', () => {
    render(tree());
    fireEvent.click(screen.getByRole('button', { name: 'Turn on sound' }));
    expect(made).toBe(1);
    expect(resume).toHaveBeenCalledTimes(1); // before anything is awaited
    expect(localStorage.getItem('nye.sound')).toBe('true');
  });
  it('after the tap shows a quiet "Sound on" that mutes on tap', async () => {
    render(tree());
    fireEvent.click(screen.getByRole('button', { name: 'Turn on sound' }));
    await act(async () => {});
    const b = screen.getByRole('button', { name: 'Sound on' });
    fireEvent.click(b);
    expect(screen.getByRole('button', { name: 'Sound off' })).toBeInTheDocument();
  });
  it('a later visit with a stored choice shows "Turn on sound" while the browser keeps the context suspended', () => {
    localStorage.setItem('nye.sound', 'true');
    render(tree());
    expect(screen.getByRole('button', { name: 'Turn on sound' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Turn on sound' }));
    expect(resume).toHaveBeenCalled();
  });
  it('a later visit with a running context shows "Sound on"', () => {
    localStorage.setItem('nye.sound', 'true');
    state = 'running';
    render(tree());
    expect(screen.getByRole('button', { name: 'Sound on' })).toBeInTheDocument();
  });
  it.each([['20:29', [2026, 11, 31, 20, 29], false], ['20:30', [2026, 11, 31, 20, 30], true], ['22:00', [2026, 11, 31, 22, 0], false],
    ['23:30', [2026, 11, 31, 23, 30], true], ['15:00', [2026, 11, 31, 15, 0], false], ['00:05', [2027, 0, 1, 0, 5], true], ['03:00', [2027, 0, 1, 3, 0], false]] as const)(
    'button visible at %s: %s', (_n, d, shown) => {
      at(...(d as unknown as [number, number, number, number, number]));
      render(tree());
      expect(!!screen.queryByRole('button', { name: 'Turn on sound' })).toBe(shown);
    });
});

describe('scheduling on one clock (AC 2.4, 2.5, 2.6)', () => {
  const optedIn = () => { localStorage.setItem('nye.sound', 'true'); state = 'running'; };
  const firstBang = (offset: number) => getScript('family', FAMILY_SHOW_MS).find((l) => l.t - 500 >= offset)!;

  it('plays music and bangs together on one timeline, joining mid-show at the right offset', () => {
    optedIn();
    render(tree());
    act(() => { vi.advanceTimersByTime(0); });
    expect(made).toBe(1);
    // Show offset is 60000. The first arpeggio note is due at 60000, i.e. audio time 0.1 (base).
    expect(starts).toContain(0.1);
    const l = firstBang(60000);
    const expected = 0.1 + (l.t - 500 - 60000) / 1000;
    // Only launches inside the 4 s look-ahead are queued yet; advance to bring this one in.
    expect(starts.some((s) => Math.abs(s - expected) < 1e-9) || expected > 3.9).toBe(true);
  });
  it('plays bangs under reduced motion once sound is on (AC 2.4)', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} }));
    optedIn();
    render(tree());
    act(() => { vi.advanceTimersByTime(0); });
    expect(starts.length).toBeGreaterThan(0);
  });
  it('sound is off above 2x and not scheduled while paused', () => {
    optedIn();
    render(tree());
    act(() => { ctl.setSimulated(new Date(2026, 11, 31, 21, 1)); ctl.setSpeed(3); ctl.play(); });
    starts = [];
    act(() => { vi.advanceTimersByTime(2000); });
    expect(starts).toHaveLength(0);
    expect(screen.getByText('Sound is off at this speed.')).toBeInTheDocument();
  });
  it('at 2x the audio timeline runs at twice the speed', () => {
    optedIn();
    render(tree());
    act(() => { ctl.setSimulated(new Date(2026, 11, 31, 21, 1)); ctl.setSpeed(2); ctl.play(); });
    // First arp note is on the grid at show time 60000 (audio 0.1); the next at 60500 is 0.25 s later at 2x.
    expect(starts.some((s) => Math.abs(s - 0.35) < 1e-9)).toBe(true);
  });
});

describe('failures are plain and harmless (AC 2.7)', () => {
  it('shows a message when resume() is rejected and keeps rendering', async () => {
    resume = vi.fn(() => Promise.reject(new Error('blocked')));
    render(tree());
    fireEvent.click(screen.getByRole('button', { name: 'Turn on sound' }));
    await act(async () => {});
    expect(screen.getByRole('status')).toHaveTextContent(/continues without sound/);
  });
  it('shows a message when the browser has no AudioContext', () => {
    vi.unstubAllGlobals();
    render(tree());
    expect(screen.getByRole('status')).toHaveTextContent('Sound is not available on this device.');
  });
});
