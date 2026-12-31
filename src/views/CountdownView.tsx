import { useNow } from '../clock/ClockProvider';
import { countdownSeconds } from '../timeline';

export function CountdownView() {
  const now = useNow();
  const s = countdownSeconds(now);
  return (
    <div className="countdown" data-view="countdown">
      <p className="countdown-label">Midnight in</p>
      <div className="countdown-number" aria-live="off" data-testid="countdown-number">{s}</div>
      <span className="visually-hidden" aria-live="polite">One minute until midnight</span>
    </div>
  );
}
