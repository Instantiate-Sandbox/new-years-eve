import { useEffect, useMemo, useRef, useState } from 'react';
import { useClockControl } from '../clock/ClockProvider';
import { FAMILY_SHOW_MS, MIDNIGHT_SHOW_MS, showOffsetMs } from '../timeline';
import { createEngine, MAX_PARTICLES, reducedCap } from './engine';
import { draw } from './draw';
import { canvasSize } from './size';
import { getScript, type Intensity } from './script';
import { useReducedMotion } from '../hooks/useReducedMotion';

export function Fireworks({ show }: { show: 'family' | 'midnight' }) {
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
    if (!canvas || !ctx) { setFallback(true); return; }
    setFallback(false);
    const engine = createEngine(script, { cap: reduced ? reducedCap : MAX_PARTICLES, gentle: reduced });
    // The show offset always comes from the clock (real or simulated), never from wall time alone.
    const offset = () => showOffsetMs(getNowRef.current(), show);
    let dpr = 1;
    const resize = () => {
      const s = canvasSize();
      dpr = s.dpr;
      if (canvas.width !== s.w) canvas.width = s.w;
      if (canvas.height !== s.h) canvas.height = s.h;
    };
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
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', resync);
      window.visualViewport?.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [script, show, reduced]);

  return fallback ? (
    <div className="show-fallback" data-testid="show-fallback" data-intensity={intensity} aria-hidden="true" />
  ) : (
    <canvas ref={canvasRef} className="fireworks-canvas" data-intensity={intensity} aria-hidden="true" />
  );
}
