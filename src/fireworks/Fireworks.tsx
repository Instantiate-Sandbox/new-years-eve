import { useEffect, useMemo, useRef, useState } from 'react';
import { useNow } from '../clock/ClockProvider';
import { FAMILY_SHOW_MS, MIDNIGHT_SHOW_MS, showOffsetMs } from '../timeline';
import { buildScript, type Intensity } from './script';
import { createEngine, MAX_PARTICLES, reducedCap } from './engine';
import { draw } from './draw';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useAudio } from '../audio/AudioProvider';

/** Sound plays slightly ahead of the visual burst so the synthesised thump lands with it. */
const SOUND_LEAD_MS = 500;

export function Fireworks({ show }: { show: 'family' | 'midnight' }) {
  const now = useNow();
  const reduced = useReducedMotion();
  const { fireworkSound } = useAudio();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);
  // Latest clock reading plus the wall time it was received, so frames interpolate without drift.
  const clockRef = useRef({ ms: now.getTime(), at: performance.now() });
  clockRef.current = { ms: now.getTime(), at: performance.now() };
  const soundRef = useRef(fireworkSound);
  soundRef.current = fireworkSound;
  const intensity: Intensity = show === 'family' ? 'subdued' : 'full';
  const length = show === 'family' ? FAMILY_SHOW_MS : MIDNIGHT_SHOW_MS;
  const script = useMemo(() => buildScript(show, length, undefined, intensity), [show, length, intensity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;
    if (!canvas || !ctx) { setFallback(true); return; }
    setFallback(false);
    const engine = createEngine(script, { cap: reduced ? reducedCap : MAX_PARTICLES });
    const offset = () => {
      const { ms, at } = clockRef.current;
      return showOffsetMs(new Date(ms + (performance.now() - at)), show);
    };
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round((window.innerWidth || 800) * dpr);
      canvas.height = Math.round((window.innerHeight || 600) * dpr);
    };
    resize();
    window.addEventListener('resize', resize);
    const start = offset();
    engine.stepTo(start); // join mid-show at the right offset
    // Launches already passed on join must not replay their sounds.
    let emitted = 0;
    while (emitted < script.length && script[emitted].t - SOUND_LEAD_MS <= start) emitted++;
    let raf = 0;
    const frame = () => {
      const o = offset();
      engine.stepTo(o);
      while (emitted < script.length && script[emitted].t - SOUND_LEAD_MS <= o) {
        const l = script[emitted++];
        if (!reduced) soundRef.current?.play(l.kind, l.size);
      }
      draw(ctx, engine.particles(), reduced, dpr);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [script, show, reduced]);

  return fallback ? (
    <div className="show-fallback" data-testid="show-fallback" data-intensity={intensity} aria-hidden="true" />
  ) : (
    <canvas ref={canvasRef} className="fireworks-canvas" data-intensity={intensity} aria-hidden="true" />
  );
}
