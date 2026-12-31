import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

export const SPEEDS = [1, 2, 3, 4, 8] as const;
export type Speed = (typeof SPEEDS)[number];

interface Ctx {
  now: Date;
  simulated: boolean;
  speed: Speed;
  playing: boolean;
  /** Simulated seconds per real second: 1 on the real clock, `speed` while playing, else 0. */
  rate: number;
  setSpeed: (s: Speed) => void;
  play: () => void;
  pause: () => void;
  /** Start (or move) the simulated clock to `d`; `null` returns to the real clock. */
  setSimulated: (d: Date | null) => void;
  /** Exact current time, computed from the base time and elapsed wall time. For animation frames. */
  getNow: () => Date;
}
const ClockCtx = createContext<Ctx | null>(null);

interface Sim { on: boolean; base: number; wallAt: number; speed: Speed; playing: boolean }
const REAL: Sim = { on: false, base: 0, wallAt: 0, speed: 1, playing: false };

const readAt = (s: Sim, wall: number) => (s.on ? s.base + (s.playing ? (wall - s.wallAt) * s.speed : 0) : wall);

export function ClockProvider({ children }: { children: ReactNode }) {
  const sim = useRef<Sim>(REAL);
  const [state, setState] = useState<Sim>(REAL);
  const [now, setNow] = useState(() => new Date());

  const getNow = useCallback(() => new Date(readAt(sim.current, Date.now())), []);
  const refresh = useCallback(() => setNow(getNow()), [getNow]);
  /** Re-base so a speed, play or pause change continues from the current value with no jump. */
  const update = useCallback((f: (cur: Sim, nowMs: number) => Sim) => {
    const wall = Date.now();
    const cur = sim.current;
    sim.current = { ...f(cur, readAt(cur, wall)), wallAt: wall };
    setState(sim.current);
    setNow(new Date(readAt(sim.current, wall)));
  }, []);

  const rate = !state.on ? 1 : state.playing ? state.speed : 0;
  // Tick fast enough that no whole simulated second is skipped at 8x.
  const interval = Math.min(250, Math.max(30, Math.floor(500 / Math.max(1, rate))));
  useEffect(() => {
    const id = setInterval(refresh, interval);
    const onVis = () => refresh();
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('focus', onVis);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('focus', onVis);
    };
  }, [interval, refresh]);

  const setSpeed = useCallback((speed: Speed) => update((c, n) => ({ ...c, on: true, base: n, speed })), [update]);
  const play = useCallback(() => update((c, n) => ({ ...c, on: true, base: n, playing: true })), [update]);
  const pause = useCallback(() => update((c, n) => ({ ...c, on: true, base: n, playing: false })), [update]);
  const setSimulated = useCallback(
    (d: Date | null) => update((c) => (d ? { ...c, on: true, base: d.getTime() } : REAL)),
    [update],
  );

  const value = useMemo<Ctx>(() => ({
    now,
    simulated: state.on,
    speed: state.speed,
    playing: state.playing,
    rate,
    getNow,
    setSpeed, play, pause, setSimulated,
  }), [now, state, rate, getNow, setSpeed, play, pause, setSimulated]);
  return <ClockCtx.Provider value={value}>{children}</ClockCtx.Provider>;
}

function useCtx(): Ctx {
  const c = useContext(ClockCtx);
  if (!c) throw new Error('ClockProvider missing');
  return c;
}
export const useNow = (): Date => useCtx().now;
export const useClockControl = () => {
  const { now: _now, ...control } = useCtx();
  return control;
};
