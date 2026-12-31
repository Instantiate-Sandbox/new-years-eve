/** Original, abstract harbour silhouette: bridge arc, sail-shaped roofs, water reflection. */
export function Harbour() {
  return (
    <svg className="harbour" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#16205a" /><stop offset="1" stopColor="#05081c" />
        </linearGradient>
      </defs>
      <path d="M0 250 Q250 120 500 250" stroke="#0a0f33" strokeWidth="14" fill="none" />
      <path d="M0 262 H500" stroke="#0a0f33" strokeWidth="8" />
      <g fill="#e9e6ff" opacity="0.9">
        <path d="M640 280 Q690 190 740 280 Z" /><path d="M720 280 Q770 215 820 280 Z" /><path d="M790 280 Q830 235 870 280 Z" />
      </g>
      <rect y="280" width="1000" height="120" fill="url(#water)" />
      <g className="reflect" fill="#ffb347" opacity="0.25">
        <rect x="660" y="285" width="6" height="40" /><rect x="740" y="285" width="6" height="55" /><rect x="820" y="285" width="6" height="35" />
      </g>
    </svg>
  );
}
