import { useState } from 'react';
import { SPEEDS, useClockControl, useNow } from '../clock/ClockProvider';
import { useReplayControl } from '../fireworks/useReplay';
import { getBoundaries, getPhase, type Phase } from '../timeline';

export const TEST_END = () => new Date(2027, 0, 1, 1, 0, 0).getTime();

const PHASE_NAMES: Record<Phase, string> = {
  before: 'Before', day: 'Day', family: 'Family show', evening: 'Evening',
  countdown: 'Countdown', final: 'Final minute', midnight: 'Midnight show', happy: 'Happy new year', greeting: 'Greeting',
};
const at = (month: number, day: number, h: number, m: number, s: number, year: number) => new Date(year, month, day, h, m, s);
const PRESETS: [string, Date][] = [
  ['12:00', at(11, 31, 12, 0, 0, 2026)],
  ['20:59:50', at(11, 31, 20, 59, 50, 2026)],
  ['23:29:50', at(11, 31, 23, 29, 50, 2026)],
  ['23:59:00', at(11, 31, 23, 59, 0, 2026)],
  ['23:59:50', at(11, 31, 23, 59, 50, 2026)],
  ['23:59:55', at(11, 31, 23, 59, 55, 2026)],
  ['00:00', at(0, 1, 0, 0, 0, 2027)],
  ['00:09:50', at(0, 1, 0, 9, 50, 2027)],
  ['00:10', at(0, 1, 0, 10, 0, 2027)],
  ['01:00', at(0, 1, 1, 0, 0, 2027)],
];

export function TestPanel({ onExit }: { onExit: () => void }) {
  const { setSimulated, setSpeed, play, pause, speed, playing } = useClockControl();
  const now = useNow();
  const [collapsed, setCollapsed] = useState(false);
  const min = getBoundaries().noon.getTime();
  const max = TEST_END();
  const phase = getPhase(now);
  const replay = useReplayControl();
  const canReplay = phase === 'happy' || phase === 'greeting';
  return (
    <section className="testmode-panel" aria-label="Test mode controls">
      <div className="testmode-head">
        <strong className="testmode-badge">TEST MODE</strong>
        <button type="button" aria-expanded={!collapsed} onClick={() => setCollapsed((c) => !c)}>
          {collapsed ? 'Show controls' : 'Hide controls'}
        </button>
      </div>
      <time data-testid="sim-time">{now.toLocaleString()}</time>
      <p className="testmode-status" data-testid="sim-status">
        {speed}x, {playing ? 'playing' : 'paused'}, phase: <span data-testid="sim-phase">{PHASE_NAMES[phase]}</span>
      </p>
      {!collapsed && (
        <>
          <div className="testmode-row">
            <button type="button" onClick={playing ? pause : play}>{playing ? 'Pause' : 'Play'}</button>
            <div role="group" aria-label="Speed" className="testmode-speeds">
              {SPEEDS.map((s) => (
                <button key={s} type="button" aria-pressed={speed === s} onClick={() => setSpeed(s)}>{s}x</button>
              ))}
            </div>
          </div>
          <input
            type="range" aria-label="Simulated time" min={min} max={max} step={1000}
            value={Math.min(max, Math.max(min, now.getTime()))}
            onChange={(e) => setSimulated(new Date(Number(e.target.value)))}
          />
          <div className="testmode-presets">
            {PRESETS.map(([label, d]) => (
              <button key={label} type="button" onClick={() => setSimulated(d)}>{label}</button>
            ))}
          </div>
          <button type="button" disabled={!canReplay || !replay} onClick={() => replay?.force()}>Replay fireworks</button>
        </>
      )}
      <button type="button" onClick={() => { setSimulated(null); onExit(); }}>Exit test mode</button>
    </section>
  );
}
