import { useEffect, useMemo, type ReactNode } from 'react';
import { useReducedMotion } from './hooks/useReducedMotion';
import { ClockProvider, useNow } from './clock/ClockProvider';
import { getPhase, type Phase } from './timeline';
import { Ticker } from './components/Ticker';
import { Plug } from './components/Plug';
import { Stage } from './components/Stage';
import { CountdownView } from './views/CountdownView';
import { FinalView } from './views/FinalView';
import { HappyView } from './views/HappyView';
import { GreetingView } from './views/GreetingView';
import { TestMode } from './testmode/TestMode';
import { Banner } from './components/Banner';
import { Footer } from './components/Footer';
import { ReplayContext, useReplay, type ReplayState } from './fireworks/useReplay';

export function AppView() {
  const reduced = useReducedMotion();
  useEffect(() => {
    document.documentElement.dataset.reducedMotion = String(reduced);
  }, [reduced]);
  const phase = getPhase(useNow());
  const replay = useReplay(phase);
  const control = useMemo(() => ({ force: replay.force }), [replay.force]);
  const handlers = { run: replay.run, onSkip: replay.skip, onWindowEnd: replay.onWindowEnd, onSettled: replay.onSettled };
  return (
    <ReplayContext.Provider value={control}>
      <Stage phase={phase} replay={replay.state} handlers={handlers}>{overlayFor(phase, replay.state)}</Stage>
      <TestMode />
      {phase !== 'family' && phase !== 'midnight' && <Banner />}
      <Footer />
    </ReplayContext.Provider>
  );
}

function overlayFor(phase: Phase, replay: ReplayState): ReactNode {
  if (replay === 'playing') return null; // the message waits for the replay to end
  switch (phase) {
    case 'countdown': return <CountdownView />;
    case 'final': return <FinalView />;
    case 'happy': return <HappyView fade={replay === 'message' || replay === 'settling'} />;
    case 'greeting': return <GreetingView />;
    case 'family':
    case 'midnight': return null;
    default:
      return (
        <>
          <Ticker />
          <Plug />
        </>
      );
  }
}

export default function App() {
  return (
    <ClockProvider>
      <AppView />
    </ClockProvider>
  );
}
