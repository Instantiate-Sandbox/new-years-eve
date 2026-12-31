import { MIDNIGHT_SHOW_MS } from '../timeline';

export const REPLAY_WINDOW_MS = 60_000;
export const REPLAY_SPEED = 8;
export const REPLAY_BG_OPACITY = 0.9;
export const REPLAY_DURATION_MS = REPLAY_WINDOW_MS / REPLAY_SPEED;
export const REPLAY_SAFETY_MS = 15_000;
export const REPLAY_KEY = 'nye:replay-seen';

/** Show offset for `elapsedMs` of wall-clock replay time, clamped to the end of the show. */
export function replayOffsetMs(elapsedMs: number): number {
  return Math.min(MIDNIGHT_SHOW_MS, MIDNIGHT_SHOW_MS - REPLAY_WINDOW_MS + REPLAY_SPEED * Math.max(0, elapsedMs));
}

let memory = false;

export function hasSeenReplay(): boolean {
  if (memory) return true;
  try { return sessionStorage.getItem(REPLAY_KEY) === '1'; } catch { return false; }
}

export function markReplaySeen(): void {
  memory = true;
  try { sessionStorage.setItem(REPLAY_KEY, '1'); } catch { /* privacy mode: in-memory only */ }
}

export function _resetReplayMemory(): void {
  memory = false;
  try { sessionStorage.removeItem(REPLAY_KEY); } catch { /* none */ }
}
