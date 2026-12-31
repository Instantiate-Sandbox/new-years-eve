import { useAudio } from '../audio/AudioProvider';

/** Only shown while a bundled music file is playing; the synthesised score needs no controls. */
export function MiniPlayer() {
  const { show, enabled, current, muted, toggleMute, next } = useAudio();
  if (!show || !enabled || !current) return null;
  return (
    <aside className="mini-player" aria-label="Music player">
      <p className="mini-track">
        <strong>{current.title}</strong> by {current.artist} <span>({current.licence})</span>
      </p>
      <button type="button" onClick={toggleMute} aria-pressed={muted}>{muted ? 'Unmute' : 'Mute'}</button>
      <button type="button" onClick={next}>Next</button>
    </aside>
  );
}
