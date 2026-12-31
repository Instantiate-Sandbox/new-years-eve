import type { ReactElement } from 'react';

type P = { label: string; children: ReactElement | ReactElement[]; from: string; to: string; id: string };

function Frame({ label, children, from, to, id }: P) {
  return (
    <svg className="art" viewBox="0 0 200 200" role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={`g-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="200" height="200" rx="12" fill={`url(#g-${id})`} />
      {children}
    </svg>
  );
}
const Star = ({ x, y, r = 4 }: { x: number; y: number; r?: number }) => (
  <circle className="art-pulse" cx={x} cy={y} r={r} fill="#fff" />
);

const arts: Record<string, () => ReactElement> = {
  'southern-cross': () => (
    <Frame id="sc" label="The Southern Cross constellation over dark water" from="#0b1030" to="#2a2f7a">
      <g>
        <Star x={100} y={40} r={6} /><Star x={100} y={130} r={7} /><Star x={65} y={85} r={5} />
        <Star x={140} y={80} r={5} /><Star x={118} y={105} r={3} />
      </g>
    </Frame>),
  wattle: () => (
    <Frame id="wa" label="Golden wattle blossoms on green leaves" from="#2d6a4f" to="#0b3d2e">
      <g>
        <path d="M20 180 Q100 60 180 160" stroke="#74c69d" strokeWidth="6" fill="none" />
        <circle className="art-pulse" cx={80} cy={100} r={14} fill="#ffb347" />
        <circle className="art-pulse" cx={115} cy={85} r={12} fill="#ffd166" />
        <circle className="art-pulse" cx={140} cy={115} r={13} fill="#ffb347" />
      </g>
    </Frame>),
  reef: () => (
    <Frame id="re" label="Colourful coral and fish on a reef" from="#00b4d8" to="#03045e">
      <g>
        <path d="M30 190 L40 120 L55 190 M70 190 L85 100 L100 190" stroke="#ff4f8b" strokeWidth="8" fill="none" />
        <ellipse className="art-pulse" cx={140} cy={70} rx={16} ry={8} fill="#ffb347" />
        <path d="M156 70 L170 60 L170 80 Z" fill="#ffb347" />
      </g>
    </Frame>),
  outback: () => (
    <Frame id="ob" label="Red desert plain under a wide sky" from="#ff9e5e" to="#9d2a0c">
      <g>
        <circle cx={140} cy={60} r={22} fill="#ffe8a3" />
        <path d="M0 140 Q60 110 120 140 T200 130 V200 H0 Z" fill="#7a1f0a" />
      </g>
    </Frame>),
  eucalypt: () => (
    <Frame id="eu" label="A gum tree with silvery leaves" from="#a8dadc" to="#1d3557">
      <g>
        <rect x={95} y={90} width={10} height={100} fill="#e5e5d8" />
        <ellipse className="art-pulse" cx={100} cy={70} rx={50} ry={34} fill="#7fb69e" />
      </g>
    </Frame>),
  sunrise: () => (
    <Frame id="su" label="Sun rising over the horizon" from="#ff4f8b" to="#ffb347">
      <g>
        <circle className="art-pulse" cx={100} cy={130} r={40} fill="#fff3b0" />
        <rect y={130} width={200} height={70} fill="#2a2f7a" />
      </g>
    </Frame>),
  harbour: () => (
    <Frame id="ha" label="Harbour with a bridge arc and sail-shaped roofs" from="#0b1030" to="#2a2f7a">
      <g>
        <path d="M0 110 Q100 40 200 110" stroke="#ffb347" strokeWidth="5" fill="none" />
        <path d="M60 150 Q80 110 100 150 Z M95 150 Q115 120 135 150 Z" fill="#f4f4ff" />
        <rect y={150} width={200} height={50} fill="#16205a" />
      </g>
    </Frame>),
  beach: () => (
    <Frame id="be" label="Beach with waves and a setting sun" from="#ffd166" to="#06aed5">
      <g>
        <circle cx={50} cy={60} r={20} fill="#ff4f8b" />
        <path d="M0 130 Q50 110 100 130 T200 130 V200 H0 Z" fill="#0077b6" />
        <path d="M0 170 Q100 150 200 170 V200 H0 Z" fill="#f5deb3" />
      </g>
    </Frame>),
  rainforest: () => (
    <Frame id="rf" label="Rainforest ferns and leaves" from="#1b4332" to="#081c15">
      <path className="art-pulse" d="M100 190 Q60 110 20 90 M100 190 Q100 100 100 40 M100 190 Q140 110 180 90" stroke="#95d5b2" strokeWidth="6" fill="none" />
    </Frame>),
  celebrate: () => (
    <Frame id="ce" label="Fireworks bursting over a celebration" from="#0b1030" to="#2a2f7a">
      <g>
        <circle className="art-pulse" cx={70} cy={80} r={26} fill="none" stroke="#ff4f8b" strokeWidth="4" strokeDasharray="4 6" />
        <circle className="art-pulse" cx={140} cy={110} r={34} fill="none" stroke="#ffb347" strokeWidth="4" strokeDasharray="4 6" />
      </g>
    </Frame>),
};

export function Art({ name }: { name: string }) {
  const C = arts[name];
  return C ? <C /> : null;
}
