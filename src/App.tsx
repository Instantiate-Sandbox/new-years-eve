import { ClockProvider, useNow } from './clock/ClockProvider';
import { getPhase } from './timeline';
import { Ticker } from './components/Ticker';
import { Accordion } from './components/Accordion';
import { Plug } from './components/Plug';
import { ShowView } from './views/ShowView';
import { CountdownView } from './views/CountdownView';
import { HappyView } from './views/HappyView';
import { GreetingView } from './views/GreetingView';

export function AppView() {
  const phase = getPhase(useNow());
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
      <AppView />
    </ClockProvider>
  );
}
