import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useClockControl, useNow } from '../clock/ClockProvider';
import { FAMILY_SHOW_MS, MIDNIGHT_SHOW_MS, getPhase, showOffsetMs } from '../timeline';
import { tracks as defaultTracks, type Track } from '../content/tracks';
import { pickTrack } from './schedule';
import { createFireworkSound } from '../fireworks/sound';
import { getScript } from '../fireworks/script';
import { createTimeline, scheduleMusic } from './music';

/** The whistle starts this long before the burst so the thump lands with the picture. */
const SOUND_LEAD_MS = 500;
/** Above this test-mode speed sound is off so it never falls out of step with the picture. */
export const MAX_SOUND_RATE = 2;
export const SOUND_KEY = 'nye.sound';
const BLOCKED = 'Sound is blocked or unavailable. The show continues without sound.';
const UNAVAILABLE = 'Sound is not available on this device. The show continues without sound.';

type CtxState = 'none' | AudioContextState;
interface AudioCtx {
  show: 'family' | 'midnight' | null;
  available: boolean;
  enabled: boolean;
  /** True when the person opted in but the browser still has the audio context suspended. */
  suspended: boolean;
  /** Sound is allowed at the current clock speed. */
  canSound: boolean;
  enable: () => void;
  muted: boolean;
  toggleMute: () => void;
  next: () => void;
  current: Track | null;
  error: string | null;
}
const Ctx = createContext<AudioCtx | null>(null);

const readPref = () => { try { return localStorage.getItem(SOUND_KEY) === 'true'; } catch { return false; } };
const writePref = (v: boolean) => { try { localStorage.setItem(SOUND_KEY, String(v)); } catch { /* private mode */ } };
const hasAudioContext = () => typeof AudioContext !== 'undefined';

export function AudioProvider({ children, tracks = defaultTracks }: { children: ReactNode; tracks?: Track[] }) {
  const now = useNow();
  const { getNow, rate } = useClockControl();
  const phase = getPhase(now);
  const show = phase === 'family' || phase === 'midnight' ? phase : null;
  const length = show === 'family' ? FAMILY_SHOW_MS : MIDNIGHT_SHOW_MS;
  const offset = show ? showOffsetMs(now, show) : 0;
  const canSound = rate > 0 && rate <= MAX_SOUND_RATE;

  const [enabled, setEnabled] = useState(readPref);
  const [muted, setMuted] = useState(false);
  const [skip, setSkip] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [ctxState, setCtxState] = useState<CtxState>('none');
  const [resyncs, setResyncs] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const webCtx = useRef<AudioContext | null>(null);
  const outRef = useRef<GainNode | null>(null);
  const fw = useMemo(() => createFireworkSound(() => webCtx.current), []);

  const current = useMemo(
    () => (show ? pickTrack(show, offset, length, tracks, skip) : null),
    [show, offset, length, tracks, skip],
  );
  useEffect(() => { setSkip(0); }, [show]);

  /** Creates the one AudioContext, only after the person opted in. */
  const ensureCtx = useCallback((): AudioContext | null => {
    if (webCtx.current) return webCtx.current;
    if (!hasAudioContext()) { if (tracks.length === 0) setError(UNAVAILABLE); return null; }
    try {
      const c = new AudioContext();
      webCtx.current = c;
      const out = c.createGain();
      out.connect(c.destination);
      outRef.current = out;
      c.onstatechange = () => setCtxState(c.state);
      setCtxState(c.state);
      return c;
    } catch {
      setError(UNAVAILABLE);
      return null;
    }
  }, [tracks.length]);

  const enable = useCallback(() => {
    setEnabled(true);
    writePref(true);
    // Created and resumed inside the tap itself: iOS Safari only allows audio started this way.
    const c = ensureCtx();
    if (!c) return;
    try {
      const r = c.resume?.() as Promise<void> | undefined;
      r?.then?.(() => { setError(null); setCtxState(c.state); }, () => setError(BLOCKED));
    } catch {
      setError(BLOCKED);
    }
  }, [ensureCtx]);

  // A person who opted in earlier gets their context when a show starts (still needs one tap if the browser says suspended).
  useEffect(() => { if (enabled && show) ensureCtx(); }, [enabled, show, ensureCtx]);
  useEffect(() => { if (outRef.current) outRef.current.gain.value = muted ? 0 : 1; }, [muted, ctxState]);

  // Music and bangs share one timeline, built from the show offset of the (real or simulated) clock.
  const useTrackFile = Boolean(current);
  useEffect(() => {
    const ctx = webCtx.current;
    const out = outRef.current;
    if (!enabled || !show || !canSound || !ctx || !out || ctxState !== 'running') return;
    const script = getScript(show, length);
    const start = showOffsetMs(getNow(), show);
    const tl = createTimeline(ctx, start, rate);
    const bus = ctx.createGain();
    bus.connect(out);
    const music = useTrackFile ? null : scheduleMusic(ctx, tl, show, length, bus);
    let next = 0;
    while (next < script.length && script[next].t - SOUND_LEAD_MS < start) next++;
    const advance = () => {
      const h = tl.horizon();
      while (next < script.length && script[next].t - SOUND_LEAD_MS <= h) {
        const l = script[next++];
        fw.play(l.kind, l.size, tl.audioAt(l.t - SOUND_LEAD_MS), bus);
      }
      music?.advance();
      // If the clock jumped (tab hidden, test-mode scrub), start over from the new offset.
      if (Math.abs(tl.expected() - showOffsetMs(getNow(), show)) > 400) setResyncs((n) => n + 1);
    };
    advance();
    const id = setInterval(advance, 500);
    return () => {
      clearInterval(id);
      music?.stop();
      try { bus.gain.value = 0; bus.disconnect(); } catch { /* already gone */ }
    };
  }, [enabled, show, length, canSound, rate, ctxState, useTrackFile, resyncs, fw, getNow]);

  const play = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    try {
      const r = el.play() as Promise<void> | undefined;
      r?.then?.(() => setError(null), () => setError(BLOCKED));
    } catch {
      setError(BLOCKED);
    }
  }, []);

  const currentId = current?.id;
  useEffect(() => {
    if (!enabled || !show) return;
    if (!currentId) { audioRef.current?.pause?.(); return; }
    play();
  }, [enabled, show, currentId, play]);

  const value: AudioCtx = {
    show,
    available: tracks.length > 0 || hasAudioContext(),
    enabled,
    suspended: enabled && ctxState === 'suspended',
    canSound,
    enable,
    muted,
    toggleMute: () => setMuted((m) => !m),
    next: () => setSkip((s) => s + 1),
    current,
    error,
  };

  return (
    <Ctx.Provider value={value}>
      {children}
      {enabled && show && current && (
        <audio
          ref={audioRef}
          key={current.id}
          src={`${import.meta.env.BASE_URL}${current.src.replace(/^\//, '')}`}
          muted={muted || !canSound}
          onError={() => setError('This track could not be loaded. The show continues without sound.')}
          onEnded={() => setSkip((s) => s + 1)}
        />
      )}
    </Ctx.Provider>
  );
}

export function useAudio(): AudioCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('AudioProvider missing');
  return c;
}
