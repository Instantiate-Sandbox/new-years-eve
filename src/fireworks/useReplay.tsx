import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { Phase } from '../timeline';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useTestParam } from '../testmode/useTestParam';
import { hasSeenReplay, markReplaySeen, REPLAY_SAFETY_MS } from './replay';

export type ReplayState = 'idle' | 'playing' | 'message' | 'settling' | 'done';

export const ReplayContext = createContext<{ force(): void } | null>(null);
export const useReplayControl = () => useContext(ReplayContext);

const isAfterShow = (p: Phase) => p === 'happy' || p === 'greeting';
const queryReplay = () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('replay') === '1';

/** Replay-on-visit state machine: idle -> playing -> message -> done. Replays once per session. */
export function useReplay(phase: Phase) {
  const reduced = useReducedMotion();
  const testOn = useTestParam();
  const after = isAfterShow(phase);
  const [run, setRun] = useState(0);
  const [state, setState] = useState<ReplayState>(() => {
    if (!after) return 'idle';
    if (testOn && queryReplay()) return 'playing';
    return reduced || hasSeenReplay() ? 'done' : 'playing';
  });
  const [prev, setPrev] = useState(phase);
  if (prev !== phase) {
    // Derived during render so the first frame of the new phase is already right.
    setPrev(phase);
    if (!after) setState('idle');
    else if (prev === 'midnight' || reduced || hasSeenReplay()) setState('done'); // they just watched it live
    else if (!isAfterShow(prev)) { setState('playing'); setRun((r) => r + 1); }
  }

  useEffect(() => { if (state === 'playing') markReplaySeen(); }, [state]);
  const prevPhase = useRef(phase);
  useEffect(() => {
    if (prevPhase.current === 'midnight' && after) markReplaySeen();
    prevPhase.current = phase;
  }, [phase, after]);

  const active = state === 'playing' || state === 'message' || state === 'settling';
  useEffect(() => {
    if (!active) return;
    const id = setTimeout(() => setState('done'), REPLAY_SAFETY_MS);
    return () => clearTimeout(id);
  }, [active, run]);

  const skip = useCallback(() => setState((s) => (s === 'playing' || s === 'message' || s === 'settling' ? 'done' : s)), []);
  const force = useCallback(() => {
    if (!testOn || !after) return;
    setState('playing');
    setRun((r) => r + 1);
  }, [testOn, after]);
  const onWindowEnd = useCallback(() => setState((s) => (s === 'playing' ? 'message' : s)), []);
  const onSettled = useCallback(() => setState((s) => (s === 'idle' ? s : 'done')), []);

  return { state, run, skip, force, onWindowEnd, onSettled };
}
