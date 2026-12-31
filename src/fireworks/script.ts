import { FIREWORK_COLORS as COLORS } from './draw';
export type Intensity = 'subdued' | 'full';
export type Launch = { t: number; x: number; y: number; color: string; size: number; kind: 'peony' | 'willow' | 'ring' | 'chrysanthemum' | 'palm' | 'crackle' };

const KINDS: Launch['kind'][] = ['peony', 'willow', 'ring', 'chrysanthemum', 'palm', 'crackle'];
const SOFT_KINDS: Launch['kind'][] = ['peony', 'willow', 'ring'];

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic launch list sorted by time. Coordinates are normalised 0..1 (y down). */
export function buildScript(show: 'family' | 'midnight', lengthMs: number, seed = 2027, intensity: Intensity = show === 'family' ? 'subdued' : 'full'): Launch[] {
  const rnd = mulberry32(seed + (show === 'family' ? 1 : 2));
  const out: Launch[] = [];
  const subdued = intensity === 'subdued';
  // subdued: sparse, low, small bursts; full: dense with escalating density and a finale.
  const gap = subdued ? 2200 : 1800;
  const finaleStart = subdued ? lengthMs : lengthMs * 0.92;
  const end = lengthMs - 1;
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const kinds = subdued ? SOFT_KINDS : KINDS;
  const size = () => (subdued ? 0.8 + rnd() * 0.25 : 0.95 + rnd() * 0.5);
  for (let t = 1000; t < finaleStart; t += gap * (0.6 + rnd() * 0.8)) {
    const n = subdued ? 1 + Math.floor((t / lengthMs) * 2) : 1 + Math.floor((t / lengthMs) * 3);
    for (let i = 0; i < n; i++) {
      out.push({
        t: Math.min(end, Math.floor(t + i * 150)),
        x: 0.1 + rnd() * 0.8,
        y: subdued ? 0.3 + rnd() * 0.2 : 0.12 + rnd() * 0.35,
        color: pick(COLORS),
        kind: pick(kinds),
        size: size(),
      });
    }
  }
  if (!subdued) {
    for (let t = finaleStart; t < end - 3000; t += 120) {
      out.push({ t: Math.floor(t), x: rnd(), y: 0.1 + rnd() * 0.4, color: pick(COLORS), kind: pick(kinds), size: size() });
    }
  }
  out.sort((a, b) => a.t - b.t);
  // Stagger: bursts closer than 120 ms to the previous one (so also any within 300 ms) are pushed to at least 120 ms after it.
  // The pass is monotone so no re-sort is needed. A tail launch that would pass `end` is dropped.
  const staggered: Launch[] = [];
  for (const l of out) {
    const prev = staggered[staggered.length - 1];
    if (prev && l.t - prev.t < 120) {
      const t = prev.t + 120;
      if (t > end) continue;
      staggered.push({ ...l, t });
    } else staggered.push(l);
  }
  return staggered;
}

const cache = new Map<string, Launch[]>();
/** Memoised script shared by the picture so all consumers read the same launches. */
export function getScript(show: 'family' | 'midnight', lengthMs: number): Launch[] {
  const k = `${show}:${lengthMs}`;
  let s = cache.get(k);
  if (!s) { s = buildScript(show, lengthMs); cache.set(k, s); }
  return s;
}
