import { useNow } from '../clock/ClockProvider';
import { countdownSeconds } from '../timeline';
import { zoneName } from './CountdownView';

/** The last minute: one huge number, 60 down to 1, reaching 0 as the midnight show begins. */
export function FinalView() {
  const s = countdownSeconds(useNow());
  return (
    <section className="overlay countdown final" aria-label="Final minute to midnight">
      <div className="countdown-scrim">
        <p className="countdown-label">Midnight in</p>
        <div className="countdown-number" aria-live="off" data-testid="countdown-number">{s}</div>
        <p className="countdown-zone">Your time: {zoneName()}</p>
        <span className="visually-hidden" role="status" aria-live="polite">One minute until midnight</span>
      </div>
    </section>
  );
}
