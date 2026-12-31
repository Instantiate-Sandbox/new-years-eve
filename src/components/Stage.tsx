import type { ReactNode } from 'react';
import type { Phase } from '../timeline';
import { Carousel } from './Carousel';
import { DimOverlay } from './DimOverlay';
import { Crowd } from './Crowd';
import { Fireworks } from '../fireworks/Fireworks';

const viewOf = (phase: Phase) => (phase === 'before' || phase === 'day' || phase === 'evening' ? 'page' : phase);

/** Main stage: the story carousel, with fireworks over it during the two show windows. */
export function Stage({ phase, children }: { phase: Phase; children?: ReactNode }) {
  return (
    <div className="stage" data-view={viewOf(phase)}>
      {children}
      <Carousel />
      <DimOverlay active={phase === 'family' || phase === 'midnight'} />
      {(phase === 'family' || phase === 'midnight') && <Crowd />}
      {(phase === 'family' || phase === 'midnight') && <Fireworks key={phase} show={phase} />}
    </div>
  );
}
