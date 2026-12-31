import { useAudio } from '../audio/AudioProvider';

export function MiniPlayer() {
  const { show, enabled, current, muted, toggleMute, next, error } = useAudio();
  if (!show || !enabled) return null;
  return (
    <aside className="mini-player" aria-label="Music player">
      {current && (
        <p className="mini-track">
          <strong>{current.title}</strong> by {current.artist} <span>({current.licence})</span>
        </p>
      )}
      {error && <p role="status" className="mini-error">{error}</p>}
      <button type="button" onClick={toggleMute} aria-pressed={muted}>{muted ? 'Unmute' : 'Mute'}</button>
      <button type="button" onClick={next}>Next</button>
    </aside>
  );
}
