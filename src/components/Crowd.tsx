/** One silhouette: x centre, height (viewBox units, 120 high), and whether an arm or phone is raised. */
type Person = { x: number; h: number; raised?: boolean };

// Fixed positions: the crowd is static and deterministic (no randomness, no animation).
const PEOPLE: Person[] = [
  { x: 40, h: 62 }, { x: 105, h: 74, raised: true }, { x: 170, h: 58 }, { x: 235, h: 68 },
  { x: 300, h: 54 }, { x: 365, h: 76 }, { x: 430, h: 64, raised: true }, { x: 495, h: 70 },
  { x: 560, h: 56 }, { x: 625, h: 72 }, { x: 690, h: 60 }, { x: 755, h: 78, raised: true },
  { x: 820, h: 66 }, { x: 885, h: 55 }, { x: 950, h: 71 }, { x: 1015, h: 63 },
  { x: 1080, h: 75, raised: true }, { x: 1145, h: 59 },
];
const GROUND = 120;

/** A static row of audience silhouettes along the bottom of the stage. Purely decorative. */
export function Crowd() {
  return (
    <div className="crowd" aria-hidden="true" data-testid="crowd">
      <svg viewBox="0 0 1200 120" preserveAspectRatio="xMidYMax slice" focusable="false">
        {PEOPLE.map((p) => {
          const top = GROUND - p.h;
          const headR = 9;
          const shoulder = top + headR * 2 + 2;
          return (
            <g key={p.x} className="crowd-person" data-height={p.h} {...(p.raised ? { 'data-raised': 'true' } : {})}>
              <circle cx={p.x} cy={top + headR} r={headR} />
              <path d={`M${p.x - 26} ${GROUND} L${p.x - 22} ${shoulder + 6} Q${p.x} ${shoulder - 4} ${p.x + 22} ${shoulder + 6} L${p.x + 26} ${GROUND} Z`} />
              {p.raised && <path d={`M${p.x + 16} ${shoulder + 4} L${p.x + 26} ${top - 6} L${p.x + 32} ${top - 4} L${p.x + 24} ${shoulder + 10} Z`} />}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
