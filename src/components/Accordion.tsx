import { useState } from 'react';
import { screens } from '../content/screens';
import { Art } from './art';
import { useReducedMotion } from '../hooks/useReducedMotion';

export function Accordion() {
  const [open, setOpen] = useState(0);
  const reduced = useReducedMotion();
  return (
    <section className={`accordion${reduced ? '' : ' panel-anim'}`} aria-label="New Year's Eve screens">
      {screens.map((s, i) => {
        const isOpen = open === i;
        return (
          <div key={s.id} className={`panel${isOpen ? ' open' : ''}`}>
            <h2>
              <button
                type="button"
                id={`btn-${s.id}`}
                aria-expanded={isOpen}
                aria-controls={`panel-${s.id}`}
                onClick={() => setOpen(i)}
              >
                <span className="num">{i + 1}</span> {s.title}
              </button>
            </h2>
            <div id={`panel-${s.id}`} role="region" aria-labelledby={`btn-${s.id}`} hidden={!isOpen} className="panel-body">
              <div className="panel-art"><Art name={s.art} /></div>
              <div className="panel-text"><h3>{s.title}</h3><p>{s.body}</p></div>
            </div>
          </div>
        );
      })}
    </section>
  );
}
