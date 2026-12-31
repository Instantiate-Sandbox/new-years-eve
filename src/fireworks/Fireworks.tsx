import { useEffect, useMemo, useRef, useState } from 'react';
import { useClockControl } from '../clock/ClockProvider';
import { FAMILY_SHOW_MS, MIDNIGHT_SHOW_MS, showOffsetMs } from '../timeline';
import { createEngine, MAX_LIFE_MS, MAX_PARTICLES, reducedCap } from './engine';
import { draw } from './draw';
import { canvasSize } from './size';
import { getScript, type Intensity } from './script';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { replayOffsetMs, REPLAY_DURATION_MS } from './replay';

export const REPLAY_FADE_MS = 1000;

type Props = {
  show: 'family' | 'midnight';
  /** `replay` re-runs the end of the midnight show at 8x from mount time, ignoring the clock. */
  mode?: 'live' | 'replay';
  onWindowEnd?: () => void;
  onSettled?: () => void;
};

export function Fireworks({ show: showProp, mode = 'live', onWindowEnd, onSettled }: Props) {
  const replay = mode === 'replay';
  const show = replay ? 'midnight' : showProp;
  const [fading, setFading] = useState(false);
  const cbs = useRef({ onWindowEnd, onSettled });
  cbs.current = { onWindowEnd, onSettled };
  const reduced = useReducedMotion();
  const { getNow } = useClockControl();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);
  const getNowRef = useRef(getNow);
  getNowRef.current = getNow;
  const intensity: Intensity = show === 'family' ? 'subdued' : 'full';
  const length = show === 'family' ? FAMILY_SHOW_MS : MIDNIGHT_SHOW_MS;
  const script = useMemo(() => getScript(show, length), [show, length]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;
    if (!canvas || !ctx) {
      setFallback(true);
      if (!replay) return;
      // No canvas: keep the state machine moving on timers (window, then the longest particle life).
      let t2: ReturnType<typeof setTimeout> | undefined;
      const t1 = setTimeout(() => {
        cbs.current.onWindowEnd?.();
        t2 = setTimeout(() => cbs.current.onSettled?.(), MAX_LIFE_MS);
      }, REPLAY_DURATION_MS);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    }
    setFallback(false);
    const engine = createEngine(script, { cap: reduced ? reducedCap : MAX_PARTICLES, gentle: reduced });
    // The show offset always comes from the clock (real or simulated), never from wall time alone.
    const t0 = performance.now();
    const elapsed = () => performance.now() - t0;
    const offset = () => (replay
      ? REPLAY_DURATION_MS >= elapsed() ? replayOffsetMs(elapsed()) : MIDNIGHT_SHOW_MS + (elapsed() - REPLAY_DURATION_MS)
      : showOffsetMs(getNowRef.current(), show));
    let windowEnded = false;
    let fadeTimer: ReturnType<typeof setTimeout> | undefined;
    let dpr = 1;
    const resize = () => {
      const s = canvasSize();
      dpr = s.dpr;
      if (canvas.width !== s.w) canvas.width = s.w;
      if (canvas.height !== s.h) canvas.height = s.h;
    };
    // In replay the offset follows elapsed wall time, so a hidden tab resyncs on the next frame.
    const resync = () => { resize(); engine.resync(offset()); };
    const onVisible = () => { if (document.visibilityState !== 'hidden') resync(); };
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resync);
    window.visualViewport?.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisible);
    engine.stepTo(offset()); // join mid-show at the right offset
    let raf = 0;
    const frame = () => {
      engine.stepTo(offset());
      draw(ctx, engine.particles(), reduced, dpr, engine.shells());
      if (replay && elapsed() >= REPLAY_DURATION_MS) {
        if (!windowEnded) { windowEnded = true; cbs.current.onWindowEnd?.(); }
        if (engine.isEmpty()) {
          setFading(true);
          fadeTimer = setTimeout(() => cbs.current.onSettled?.(), reduced ? 0 : REPLAY_FADE_MS);
          return; // settled: stop the loop
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(fadeTimer);
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', resync);
      window.visualViewport?.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [script, show, reduced, replay]);

  return fallback ? (
    <div className={'show-fallback' + (fading ? ' fading' : '')} data-testid="show-fallback" data-intensity={intensity} aria-hidden="true" />
  ) : (
    <canvas ref={canvasRef} className={'fireworks-canvas' + (fading ? ' fading' : '')} data-intensity={intensity} aria-hidden="true" />
  );
}
