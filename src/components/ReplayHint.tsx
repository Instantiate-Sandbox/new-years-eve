import { useEffect, useRef } from 'react';

/** Announces the replay and lets any key, click or tap skip it. Never calls preventDefault. */
export function ReplayHint({ onSkip }: { onSkip: () => void }) {
  const cb = useRef(onSkip);
  cb.current = onSkip;
  useEffect(() => {
    let done = false;
    const off = () => ['keydown', 'pointerdown', 'click'].forEach((t) => window.removeEventListener(t, handler));
    const handler = (e: Event) => {
      // The test panel's own "Replay fireworks" button must not skip the replay it just started.
      if ((e.target as Element | null)?.closest?.('.testmode')) return;
      if (done) return;
      done = true;
      off();
      cb.current();
    };
    ['keydown', 'pointerdown', 'click'].forEach((t) => window.addEventListener(t, handler));
    return off;
  }, []);
  return (
    <>
      <p role="status" className="visually-hidden">Replaying the fireworks. Press any key to skip.</p>
      <p className="replay-hint" aria-hidden="true">Press any key to skip</p>
    </>
  );
}
