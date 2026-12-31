import { useNow } from '../clock/ClockProvider';
import { msToMidnight } from '../timeline';
import logo from '../assets/logo.svg';

export function formatHMS(ms: number): string {
  const s = Math.floor(Math.max(0, ms) / 1000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
}

export function Ticker() {
  const now = useNow();
  const ms = msToMidnight(now);
  // Live region text only changes once per minute.
  const minutes = Math.ceil(ms / 60000);
  const live = `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} until midnight`;
  return (
    <header className="ticker">
      <img className="brand-logo" src={logo} alt="Instantiate" />
      <span>Countdown to midnight</span>{' '}
      <strong className="ticker-time" aria-hidden="true">{formatHMS(ms)}</strong>
      <span className="visually-hidden" aria-live="polite">{live}</span>
    </header>
  );
}
