import { useEffect } from 'react';
import { useReducedMotion } from './hooks/useReducedMotion';
import { ClockProvider, useNow } from './clock/ClockProvider';
import { getPhase, type Phase } from './timeline';
import { Ticker } from './components/Ticker';
import { Accordion } from './components/Accordion';
import { Plug } from './components/Plug';
import { ShowView } from './views/ShowView';
import { CountdownView } from './views/CountdownView';
import { HappyView } from './views/HappyView';
import { GreetingView } from './views/GreetingView';
import { TestMode } from './testmode/TestMode';
import { AudioProvider } from './audio/AudioProvider';
import { SoundButton } from './components/SoundButton';
import { MiniPlayer } from './components/MiniPlayer';

export function AppView() {
  const reduced = useReducedMotion();
  useEffect(() => {
    document.documentElement.dataset.reducedMotion = String(reduced);
  }, [reduced]);
  const phase = getPhase(useNow());
  return (
    <>
      <PhaseView phase={phase} />
      <TestMode />
      <SoundButton />
      <MiniPlayer />
    </>
  );
}

function PhaseView({ phase }: { phase: Phase }) {
  switch (phase) {
    case 'family': return <ShowView key="family" show="family" />;
    case 'midnight': return <ShowView key="midnight" show="midnight" />;
    case 'countdown': return <CountdownView />;
    case 'happy': return <HappyView />;
    case 'greeting': return <GreetingView />;
    default:
      return (
        <div data-view="page">
          <Ticker />
          <main><Accordion /></main>
          <Plug />
        </div>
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
