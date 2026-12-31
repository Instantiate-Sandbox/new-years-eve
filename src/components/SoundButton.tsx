import { useAudio } from '../audio/AudioProvider';

export function SoundButton() {
  const { show, available, enabled, enable } = useAudio();
  if (!show || !available || enabled) return null;
  return <button type="button" className="sound-button" onClick={enable}>Tap to start sound</button>;
}
