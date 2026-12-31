import { useClockControl, useNow } from '../clock/ClockProvider';
import { getBoundaries } from '../timeline';

const at = (month: number, day: number, h: number, m: number, s: number, year: number) => new Date(year, month, day, h, m, s);
const PRESETS: [string, Date][] = [
  ['12:00', at(11, 31, 12, 0, 0, 2026)],
  ['20:59:50', at(11, 31, 20, 59, 50, 2026)],
  ['23:59:00', at(11, 31, 23, 59, 0, 2026)],
  ['23:59:55', at(11, 31, 23, 59, 55, 2026)],
  ['00:00', at(0, 1, 0, 0, 0, 2027)],
  ['00:10', at(0, 1, 0, 10, 0, 2027)],
  ['01:00', at(0, 1, 1, 0, 0, 2027)],
];

export function TestPanel({ onExit }: { onExit: () => void }) {
  const { setOverride } = useClockControl();
  const now = useNow();
  const min = getBoundaries().noon.getTime();
  const max = new Date(2027, 0, 1, 1, 0, 0).getTime();
  return (
    <section className="testmode-panel" aria-label="Test mode controls">
      <strong className="testmode-badge">TEST MODE</strong>
      <time>{now.toLocaleString()}</time>
      <input
        type="range" aria-label="Simulated time" min={min} max={max} step={1000}
        value={Math.min(max, Math.max(min, now.getTime()))}
        onChange={(e) => setOverride(new Date(Number(e.target.value)))}
      />
      <div className="testmode-presets">
        {PRESETS.map(([label, d]) => (
          <button key={label} type="button" onClick={() => setOverride(d)}>{label}</button>
        ))}
      </div>
      <button type="button" onClick={() => { setOverride(null); onExit(); }}>Exit test mode</button>
    </section>
  );
}
