import { useEffect, type ReactNode } from 'react';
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
import { AudioProvider } from './audio/AudioProvider';
import { SoundButton } from './components/SoundButton';
import { Footer } from './components/Footer';
import { MiniPlayer } from './components/MiniPlayer';

export function AppView() {
  const reduced = useReducedMotion();
  useEffect(() => {
    document.documentElement.dataset.reducedMotion = String(reduced);
  }, [reduced]);
  const phase = getPhase(useNow());
  return (
    <>
      <Stage phase={phase}>{overlayFor(phase)}</Stage>
      <TestMode />
      <SoundButton />
      <MiniPlayer />
      <Footer />
    </>
  );
}

function overlayFor(phase: Phase): ReactNode {
  switch (phase) {
    case 'countdown': return <CountdownView />;
    case 'final': return <FinalView />;
    case 'happy': return <HappyView />;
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
      <AudioProvider>
        <AppView />
      </AudioProvider>
    </ClockProvider>
  );
}
