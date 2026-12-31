import { useEffect, useRef, useState } from 'react';
import { useClockControl, useNow } from '../clock/ClockProvider';
import { getBoundaries } from '../timeline';
import { TestPanel } from './TestPanel';
import { useTestParam } from './useTestParam';

/** Hidden test mode: only opens via `?test=NYE2026`. No visible entry point. */
export function TestMode() {
  const enabled = useTestParam();
  const [open, setOpen] = useState(true);
  const { setOverride } = useClockControl();
  const now = useNow();
  const nowRef = useRef(now);
  nowRef.current = now;
  useEffect(() => {
    if (!enabled) return;
    const min = getBoundaries().noon.getTime();
    const max = new Date(2027, 0, 1, 1, 0, 0).getTime();
    setOverride(new Date(Math.min(max, Math.max(min, nowRef.current.getTime()))));
  }, [enabled, setOverride]);
  if (!enabled || !open) return null;
  return (
    <div className="testmode">
      <TestPanel onExit={() => setOpen(false)} />
    </div>
  );
}
