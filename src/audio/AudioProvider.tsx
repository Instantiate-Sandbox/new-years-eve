import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNow } from '../clock/ClockProvider';
import { FAMILY_SHOW_MS, MIDNIGHT_SHOW_MS, getPhase, showOffsetMs } from '../timeline';
import { tracks as defaultTracks, type Track } from '../content/tracks';
import { pickTrack } from './schedule';

interface AudioCtx {
  show: 'family' | 'midnight' | null;
  available: boolean;
  enabled: boolean;
  enable: () => void;
  muted: boolean;
  toggleMute: () => void;
  next: () => void;
  current: Track | null;
  error: string | null;
}
const Ctx = createContext<AudioCtx | null>(null);

export function AudioProvider({ children, tracks = defaultTracks }: { children: ReactNode; tracks?: Track[] }) {
  const now = useNow();
  const phase = getPhase(now);
  const show = phase === 'family' || phase === 'midnight' ? phase : null;
  const length = show === 'family' ? FAMILY_SHOW_MS : MIDNIGHT_SHOW_MS;
  const offset = show ? showOffsetMs(now, show) : 0;

  const [enabled, setEnabled] = useState(false);
  const [muted, setMuted] = useState(false);
  const [skip, setSkip] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const current = useMemo(
    () => (show ? pickTrack(show, offset, length, tracks, skip) : null),
    [show, offset, length, tracks, skip],
  );
  // Reset the skip when the show changes (e.g. test-mode jumps).
  useEffect(() => { setSkip(0); }, [show]);

  const play = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    try {
      const r = el.play() as Promise<void> | undefined;
      r?.then?.(() => setError(null), () => setError('Sound is blocked or unavailable. The show continues without sound.'));
    } catch {
      setError('Sound is blocked or unavailable. The show continues without sound.');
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
    available: tracks.length > 0,
    enabled,
    enable: () => { setEnabled(true); },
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
          muted={muted}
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
