import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { replayOffsetMs, hasSeenReplay, markReplaySeen, _resetReplayMemory, REPLAY_DURATION_MS } from './replay';

beforeEach(() => _resetReplayMemory());
afterEach(() => vi.restoreAllMocks());

describe('replayOffsetMs', () => {
  it.each([[0, 540000], [7500, 600000], [3750, 570000], [99999, 600000]])('%i -> %i', (t, o) => {
    expect(replayOffsetMs(t)).toBe(o);
  });
  it('lasts 7.5 s', () => expect(REPLAY_DURATION_MS).toBe(7500));
});

describe('session flag', () => {
  it('starts unset', () => expect(hasSeenReplay()).toBe(false));
  it('writes sessionStorage', () => {
    markReplaySeen();
    expect(sessionStorage.getItem('nye:replay-seen')).toBe('1');
    expect(hasSeenReplay()).toBe(true);
  });
  it('falls back to memory when storage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('x'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('x'); });
    expect(() => markReplaySeen()).not.toThrow();
    expect(hasSeenReplay()).toBe(true);
  });
});
