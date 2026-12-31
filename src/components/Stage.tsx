import type { ReactNode } from 'react';
import type { Phase } from '../timeline';
import { Carousel } from './Carousel';
import { DimOverlay } from './DimOverlay';
import { Crowd } from './Crowd';
import { ReplayHint } from './ReplayHint';
import { Fireworks } from '../fireworks/Fireworks';
import type { ReplayState } from '../fireworks/useReplay';

const viewOf = (phase: Phase) => (phase === 'before' || phase === 'day' || phase === 'evening' ? 'page' : phase);

export type ReplayHandlers = { run?: number; onSkip?: () => void; onWindowEnd?: () => void; onSettled?: () => void };

/** Main stage: the story carousel, with fireworks over it during the two show windows and the post-show replay. */
export function Stage({ phase, replay = 'idle', handlers = {}, children }: { phase: Phase; replay?: ReplayState; handlers?: ReplayHandlers; children?: ReactNode }) {
  const live = phase === 'family' || phase === 'midnight';
  const replaying = replay === 'playing' || replay === 'message' || replay === 'settling';
  return (
    <div className="stage" data-view={viewOf(phase)} data-replay={replay}>
      {children}
      <Carousel />
      <DimOverlay active={live || replaying} level={replay === 'done' ? 'bg' : 'full'} />
      {(live || replaying) && <Crowd />}
      {live && <Fireworks key={phase} show={phase} />}
      {replaying && (
        <Fireworks
          key={`replay-${handlers.run ?? 0}`} show="midnight" mode="replay"
          onWindowEnd={handlers.onWindowEnd} onSettled={handlers.onSettled}
        />
      )}
      {replay === 'playing' && handlers.onSkip && <ReplayHint onSkip={handlers.onSkip} />}
    </div>
  );
}
