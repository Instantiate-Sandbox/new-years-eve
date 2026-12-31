import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

interface Ctx {
  now: Date;
  override: Date | null;
  setOverride: (d: Date | null) => void;
}
const ClockCtx = createContext<Ctx | null>(null);

export function ClockProvider({ children }: { children: ReactNode }) {
  const [real, setReal] = useState(() => new Date());
  const [override, setOverride] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setReal(new Date());
    const id = setInterval(tick, 250);
    const onVis = () => tick();
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('focus', onVis);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('focus', onVis);
    };
  }, []);

  const value = useMemo<Ctx>(
    () => ({ now: override ?? real, override, setOverride }),
    [override, real],
  );
  return <ClockCtx.Provider value={value}>{children}</ClockCtx.Provider>;
}

function useCtx(): Ctx {
  const c = useContext(ClockCtx);
  if (!c) throw new Error('ClockProvider missing');
  return c;
}
export const useNow = (): Date => useCtx().now;
export function useClockControl() {
  const { override, setOverride } = useCtx();
  return { override, setOverride };
}
