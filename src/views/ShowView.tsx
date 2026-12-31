import { useEffect, useMemo, useRef, useState } from 'react';
import { useNow } from '../clock/ClockProvider';
import { FAMILY_SHOW_MS, MIDNIGHT_SHOW_MS, showOffsetMs } from '../timeline';
import { buildScript } from '../fireworks/script';
import { createEngine } from '../fireworks/engine';
import { draw } from '../fireworks/draw';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { Harbour } from '../scene/Harbour';

export function ShowView({ show }: { show: 'family' | 'midnight' }) {
  const now = useNow();
  const reduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);
  // Latest clock reading plus the wall time it was received, so frames interpolate without drift.
  const clockRef = useRef({ ms: now.getTime(), at: performance.now() });
  clockRef.current = { ms: now.getTime(), at: performance.now() };
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;
  const length = show === 'family' ? FAMILY_SHOW_MS : MIDNIGHT_SHOW_MS;
  const script = useMemo(() => buildScript(show, length), [show, length]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;
    if (!canvas || !ctx) { setFallback(true); return; }
    setFallback(false);
    const engine = createEngine(script);
    const offset = () => {
      const { ms, at } = clockRef.current;
      return showOffsetMs(new Date(ms + (performance.now() - at)), show);
    };
    const resize = () => { canvas.width = window.innerWidth || 800; canvas.height = window.innerHeight || 600; };
    resize();
    window.addEventListener('resize', resize);
    engine.stepTo(offset()); // join mid-show at the right offset
    let raf = 0;
    const frame = () => {
      engine.stepTo(offset());
      draw(ctx, engine.particles(), reducedRef.current);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [script, show]);

  return (
    <div className={`show show-${show}`} data-view={show}>
      <Harbour />
      {fallback ? (
        <div className="show-fallback" data-testid="show-fallback" role="img" aria-label="Fireworks over the harbour" />
      ) : (
        <canvas ref={canvasRef} className="show-canvas" role="img" aria-label={`${show === 'family' ? 'Family' : 'Midnight'} fireworks show over the harbour`} />
      )}
    </div>
  );
}
