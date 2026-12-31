// Shared helpers for the share-preview asset generators (run with `pnpm assets:og`).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

export const SITE_ORIGIN = 'https://instantiate-sandbox.github.io/new-years-eve';
export const TITLE = "Happy New Year's Eve from Sydney, Australia!";
export const DESCRIPTION = 'Countdown to midnight and may all your resolutions come through.';
export const CAPTION = "Happy New Year's Eve, and may all your resolutions come through";
export const ALT = "Fireworks over Sydney Harbour and the Opera House at night, with the words Happy New Year's Eve from Sydney, Australia!";
export const PALETTE = { navy: '#0b1030', indigo: '#2a2f7a', gold: '#ffb347', pink: '#ff4f8b', text: '#f4f4ff' };
export const FONT_FILE = fileURLToPath(new URL('./fonts/DejaVuSans-Bold.ttf', import.meta.url));
const FONT_FAMILY = 'DejaVu Sans';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r2 = (n) => Math.round(n * 100) / 100;
const COLORS = [PALETTE.gold, PALETTE.pink, '#ffffff', '#9fb4ff'];

// Bursts are laid out on a 1200x630 design grid; t is seconds (the still uses t = 3).
const BURSTS = [
  { x: 300, y: 190, start: 0.2, color: 0 },
  { x: 880, y: 150, start: 1.4, color: 1 },
  { x: 600, y: 250, start: 2.6, color: 2 },
  { x: 1000, y: 280, start: 3.8, color: 3 },
  { x: 180, y: 300, start: 4.6, color: 1 },
  { x: 740, y: 120, start: 5.6, color: 0 },
  { x: 420, y: 110, start: 6.6, color: 2 },
];
const BURST_LIFE = 2.2;
const SPARKS = 36;

function fireworks(t) {
  let out = '';
  BURSTS.forEach((b, i) => {
    // Repeat the burst so the scene is never empty (period 8 s).
    const age = (((t - b.start) % 8) + 8) % 8;
    if (age > BURST_LIFE) return;
    const rand = mulberry32(1000 + i);
    const p = age / BURST_LIFE;
    const ease = 1 - (1 - p) ** 3;
    const fade = Math.max(0, 1 - p) ** 1.2;
    const col = COLORS[b.color];
    for (let k = 0; k < SPARKS; k++) {
      const ang = (k / SPARKS) * Math.PI * 2 + rand() * 0.2;
      const speed = 70 + rand() * 60;
      const x = b.x + Math.cos(ang) * speed * ease * 1.6;
      const y = b.y + Math.sin(ang) * speed * ease * 1.6 + 30 * p * p;
      const x0 = b.x + Math.cos(ang) * speed * Math.max(0, ease - 0.12) * 1.6;
      const y0 = b.y + Math.sin(ang) * speed * Math.max(0, ease - 0.12) * 1.6 + 30 * Math.max(0, p - 0.1) ** 2;
      out += `<line x1="${r2(x0)}" y1="${r2(y0)}" x2="${r2(x)}" y2="${r2(y)}" stroke="${col}" stroke-width="3" stroke-linecap="round" opacity="${r2(fade)}"/>`;
    }
    // reflection on the water
    out += `<ellipse cx="${b.x}" cy="${530 + (b.y % 30)}" rx="${r2(50 * ease + 10)}" ry="6" fill="${col}" opacity="${r2(fade * 0.35)}"/>`;
  });
  return out;
}

const STARS = (() => {
  const rand = mulberry32(7);
  let s = '';
  for (let i = 0; i < 60; i++) s += `<circle cx="${Math.floor(rand() * 1200)}" cy="${Math.floor(rand() * 380)}" r="${r2(0.6 + rand() * 1.2)}" fill="#fff" opacity="${r2(0.3 + rand() * 0.6)}"/>`;
  return s;
})();

// Opera House silhouette (sails) and harbour water.
const HARBOUR = `
<rect x="0" y="440" width="1200" height="190" fill="url(#water)"/>
<g fill="#e9e6ff" opacity="0.92">
<path d="M640 440 Q650 360 740 330 Q735 390 740 440Z"/>
<path d="M740 440 Q750 340 850 300 Q845 380 850 440Z"/>
<path d="M850 440 Q870 350 940 340 Q935 400 940 440Z"/>
<path d="M580 440 Q585 395 640 380 Q640 410 640 440Z"/>
</g>
<rect x="560" y="438" width="420" height="10" fill="#1a2060"/>
<g stroke="#e9e6ff" stroke-width="2" opacity="0.18">
<line x1="660" y1="460" x2="720" y2="460"/><line x1="780" y1="470" x2="860" y2="470"/><line x1="680" y1="490" x2="740" y2="490"/>
</g>`;

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const FONT_OPTS = { loadSystemFonts: false, fontFiles: [FONT_FILE], defaultFontFamily: FONT_FAMILY };

export function measureTextWidth(text, fontSize) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="4000" height="200"><text x="0" y="100" font-family="${FONT_FAMILY}" font-weight="700" font-size="${fontSize}">${esc(text)}</text></svg>`;
  return new Resvg(svg, { font: FONT_OPTS }).getBBox()?.width ?? 0;
}

// Fit text into maxWidth: one line, else a balanced word split (maxLines > 1), else a smaller font.
export function fitText(text, { maxWidth, fontSize, minFontSize = fontSize, maxLines = 1 }) {
  const words = text.split(' ');
  for (let size = fontSize; size >= minFontSize; size -= 1) {
    if (measureTextWidth(text, size) <= maxWidth) return { lines: [text], fontSize: size };
    if (maxLines > 1 && size === fontSize) {
      let best = null;
      for (let i = 1; i < words.length; i++) {
        const lines = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
        const w = lines.map((l) => measureTextWidth(l, size));
        if (Math.max(...w) <= maxWidth && (!best || Math.max(...w) < best.max)) best = { lines, max: Math.max(...w) };
      }
      if (best) return { lines: best.lines, fontSize: size };
    }
  }
  throw new Error(`Text does not fit in ${maxWidth}px: ${text}`);
}

export function sceneSvg({ width, height, t, caption, captionOpacity = 1, withTitle }) {
  const s = width / 1200;
  const MAX_W = 1152; // 1200 design grid minus 24 px margins
  let captionSvg = '';
  if (caption) {
    const c = fitText(caption, { maxWidth: MAX_W, fontSize: 40, minFontSize: 28, maxLines: 1 });
    captionSvg = `<g opacity="${r2(captionOpacity)}"><rect x="0" y="500" width="1200" height="130" fill="${PALETTE.navy}" opacity="0.72"/>` +
      `<text x="600" y="580" text-anchor="middle" font-family="${FONT_FAMILY}" font-weight="700" font-size="${c.fontSize}" fill="${PALETTE.text}">${esc(c.lines[0])}</text></g>`;
  }
  let titleSvg = '';
  if (withTitle) {
    const t = fitText(TITLE, { maxWidth: MAX_W, fontSize: 48, minFontSize: 40, maxLines: 2 });
    const y0 = t.lines.length > 1 ? 515 : 545;
    titleSvg = t.lines.map((l, i) => `<text x="600" y="${y0 + i * 56}" text-anchor="middle" font-family="${FONT_FAMILY}" font-weight="700" font-size="${t.fontSize}" fill="${PALETTE.text}">${esc(l)}</text>`).join('') +
      `<text x="1170" y="610" text-anchor="end" font-family="${FONT_FAMILY}" font-weight="700" font-size="30" fill="${PALETTE.gold}">Instantiate</text>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 1200 ${r2(1200 * height / width)}">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PALETTE.navy}"/><stop offset="1" stop-color="${PALETTE.indigo}"/></linearGradient>
<linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PALETTE.indigo}"/><stop offset="1" stop-color="${PALETTE.navy}"/></linearGradient>
</defs>
<rect width="1200" height="${r2(1200 * height / width)}" fill="url(#sky)"/>${STARS}${fireworks(t)}${HARBOUR}${titleSvg}${captionSvg}</svg>`;
}

export function rasterise(svg, width) {
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: { loadSystemFonts: false, fontFiles: [FONT_FILE], defaultFontFamily: FONT_FAMILY },
  });
  return resvg.render().asPng();
}

export async function requireTool(name, loader) {
  try {
    return await loader();
  } catch (err) {
    throw new Error(`Missing required tool: ${name}. Run \`pnpm install\` (it needs network access to fetch its binary). Cause: ${err?.message ?? err}`);
  }
}

export function readText(path) {
  return readFileSync(path, 'utf8');
}
