import { useAudio } from '../audio/AudioProvider';
import { useNow } from '../clock/ClockProvider';
import { getBoundaries } from '../timeline';

/** The button is offered ahead of each show, from 20:30 and from 23:30, so a visitor can opt in early. */
export function soundWindow(now: Date): boolean {
  const b = getBoundaries();
  const base = new Date(b.nine.getTime() - 30 * 60_000);
  const n = now.getTime();
  return (n >= base.getTime() && n < b.familyEnd.getTime()) || (n >= b.countdownStart.getTime() && n < b.midnightEnd.getTime());
}

export function SoundButton() {
  const { available, enabled, suspended, muted, enable, toggleMute, error, canSound } = useAudio();
  const inWindow = soundWindow(useNow());
  if (!inWindow) return null;
  if (!available) return <p role="status" className="sound-note">Sound is not available on this device.</p>;
  const needsTap = !enabled || suspended;
  return (
    <div className="sound-control">
      {needsTap ? (
        <button type="button" className="sound-button" onClick={enable}>Turn on sound</button>
      ) : (
        <button type="button" className="sound-button is-on" aria-pressed={!muted} onClick={toggleMute}>
          {muted ? 'Sound off' : 'Sound on'}
        </button>
      )}
      {enabled && !canSound && <p className="sound-note">Sound is off at this speed.</p>}
      {error && <p role="status" className="sound-note">{error}</p>}
    </div>
  );
}
