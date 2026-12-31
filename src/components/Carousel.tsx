import { useCallback, useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react';
import { panels as defaultPanels, type Panel } from '../content/panels';
import { useReducedMotion } from '../hooks/useReducedMotion';

const SWIPE_PX = 50;

type Props = { panels?: Panel[]; autoAdvanceMs?: number; children?: ReactNode };

export function Carousel({ panels = defaultPanels, autoAdvanceMs = 15000, children }: Props) {
  const reduced = useReducedMotion();
  const n = panels.length;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [manual, setManual] = useState(false);
  const [broken, setBroken] = useState<Record<string, true>>({});
  const touchX = useRef<number | null>(null);

  const go = useCallback((delta: number) => setIndex((i) => (i + delta + n) % n), [n]);
  const userGo = useCallback((delta: number) => { setManual(true); setPlaying(false); go(delta); }, [go]);
  const userTo = (i: number) => { setManual(true); setPlaying(false); setIndex(i); };

  useEffect(() => {
    if (!playing || n < 2) return;
    const id = setTimeout(() => { setManual(false); go(1); }, autoAdvanceMs);
    return () => clearTimeout(id);
  }, [playing, index, n, autoAdvanceMs, go]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
      if (e.key === 'ArrowRight') userGo(1);
      else if (e.key === 'ArrowLeft') userGo(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [userGo]);

  const onTouchStart = (e: TouchEvent) => { touchX.current = e.touches[0]?.clientX ?? null; };
  const onTouchEnd = (e: TouchEvent) => {
    const start = touchX.current;
    touchX.current = null;
    const end = e.changedTouches[0]?.clientX;
    if (start == null || end == null) return;
    const d = end - start;
    if (Math.abs(d) > SWIPE_PX) userGo(d < 0 ? 1 : -1);
  };

  const mode = reduced || !manual ? 'fade' : 'slide';

  return (
    <section
      className={`carousel${reduced ? ' is-reduced' : ''}`}
      role="region"
      aria-roledescription="carousel"
      aria-label="Australian stories"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {panels.map((p, i) => {
        const active = i === index;
        return (
          <div
            key={p.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${n}`}
            aria-hidden={!active}
            {...(active ? {} : { inert: '' as never })}
            data-active={active}
            data-panel={p.id}
            className={`carousel-panel ${mode}${active ? ' is-active' : ''}`}
          >
            {!broken[p.id] && (
              <img
                className="carousel-backdrop"
                src={p.image}
                alt=""
                loading={i === 0 ? 'eager' : 'lazy'}
                decoding="async"
                onError={() => setBroken((b) => ({ ...b, [p.id]: true }))}
              />
            )}
            <article className="carousel-card">
              <p className="carousel-eyebrow">{p.kind === 'story' ? '2026 story' : 'Loved about Australia'}</p>
              <h2>{p.title}</h2>
              <p className="carousel-body">{p.body}</p>
              <p className="carousel-source">
                {p.source ? (
                  <a href={p.source} target="_blank" rel="noopener noreferrer" tabIndex={active ? 0 : -1}>Source: Wikipedia</a>
                ) : (
                  'Supplied story'
                )}
              </p>
            </article>
          </div>
        );
      })}
      <div className="carousel-controls">
        <button type="button" className="carousel-btn" aria-label="Previous panel" onClick={() => userGo(-1)}>‹</button>
        <div className="carousel-dots">
          {panels.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className="carousel-dot"
              aria-label={`Go to panel ${i + 1}`}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => userTo(i)}
            />
          ))}
        </div>
        <button type="button" className="carousel-btn" aria-label="Next panel" onClick={() => userGo(1)}>›</button>
        <button
          type="button"
          className="carousel-btn carousel-pause"
          aria-label={playing ? 'Pause auto-advance' : 'Play auto-advance'}
          onClick={() => setPlaying((p) => !p)}
        >{playing ? '❚❚' : '▶'}</button>
      </div>
      {children}
    </section>
  );
}
