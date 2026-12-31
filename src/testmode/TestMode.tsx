import { useEffect, useRef, useState } from 'react';
import { useClockControl, useNow } from '../clock/ClockProvider';
import { getBoundaries } from '../timeline';
import { TestPanel, TEST_END } from './TestPanel';
import { useTestParam } from './useTestParam';

/** Hidden test mode: only opens via `?test=NYE2026`. No visible entry point. */
export function TestMode() {
  const enabled = useTestParam();
  const [open, setOpen] = useState(true);
  const { setSimulated } = useClockControl();
  const now = useNow();
  const nowRef = useRef(now);
  nowRef.current = now;
  useEffect(() => {
    if (!enabled) return;
    const min = getBoundaries().noon.getTime();
    // Start at the real current time, clamped into the testable window (visitor's own zone).
    setSimulated(new Date(Math.min(TEST_END(), Math.max(min, nowRef.current.getTime()))));
    return () => setSimulated(null);
  }, [enabled, setSimulated]);
  if (!enabled || !open) return null;
  return (
    <div className="testmode">
      <TestPanel onExit={() => setOpen(false)} />
    </div>
  );
}
