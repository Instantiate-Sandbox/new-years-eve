import { useNow } from '../clock/ClockProvider';
import { msToMidnight } from '../timeline';

const pad = (n: number) => String(n).padStart(2, '0');

export function zoneName(): string {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'your device clock'; } catch { return 'your device clock'; }
}

/** The hero countdown, 23:30 to 23:59: hours, minutes and seconds to midnight, from the visitor's own clock. */
export function CountdownView() {
  const now = useNow();
  const ms = msToMidnight(now);
  const total = Math.ceil(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  // The live region changes once a minute so screen readers are not flooded.
  const mins = Math.ceil(ms / 60000);
  const live = `${mins} ${mins === 1 ? 'minute' : 'minutes'} until midnight`;
  return (
    <section className="overlay countdown" aria-label="Countdown to midnight" data-testid="countdown-hero">
      <div className="countdown-scrim">
        <p className="countdown-label">Midnight in</p>
        <div className="countdown-hms" aria-hidden="true" data-testid="countdown-hms">
          {([[h, 'hours'], [m, 'minutes'], [s, 'seconds']] as const).map(([v, label]) => (
            <div className="countdown-unit" key={label}>
              <span className="countdown-digits">{pad(v)}</span>
              <span className="countdown-unit-label">{label}</span>
            </div>
          ))}
        </div>
        <p className="countdown-cta" data-testid="countdown-cta">Stick around for the fireworks</p>
        <p className="countdown-zone" data-testid="countdown-zone">Your time: {zoneName()}</p>
        <span className="visually-hidden" role="status" aria-live="polite">{live}</span>
      </div>
    </section>
  );
}
