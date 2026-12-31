import type { Launch } from './script';
import { mulberry32 } from './script';

export const STEP_MS = 16;
export const MAX_PARTICLES = 2500;
export const reducedCap = Math.floor(MAX_PARTICLES * 0.4);
export const RISE_MIN_MS = 1200;
export const RISE_MAX_MS = 1800;
export const BURST_SPEED = { min: 0.00003, max: 0.00009 };
export const BURST_LIFE = { min: 3000, max: 4500 };
export const GENTLE_SPEED_FACTOR = 0.5;
export const GENTLE_LIFE_FACTOR = 1.3;
/** Anything older than a shell's rise plus the longest (gentle) burst life is certainly gone. */
export const MAX_LIFE_MS = RISE_MAX_MS + BURST_LIFE.max * GENTLE_LIFE_FACTOR;
/** A rising shell: y is normalised (ground = 1.0), py the previous step's y (for the tail), progress 0..1 of the rise. */
export type Shell = { x: number; y: number; py: number; progress: number; color: string; gentle: boolean };

/** Deterministic rise time for the launch at `index`, in [RISE_MIN_MS, RISE_MAX_MS]. */
export function riseMs(index: number): number {
  const r = mulberry32(index * 104729 + 7)();
  return Math.round(RISE_MIN_MS + r * (RISE_MAX_MS - RISE_MIN_MS));
}
export type Particle = { x: number; y: number; px: number; py: number; vx: number; vy: number; age: number; life: number; color: string; trail: boolean };

const GRAVITY = 0.00000003; // normalised units per ms^2
const COUNT: Record<Launch['kind'], number> = { peony: 36, willow: 28, ring: 32, chrysanthemum: 52, palm: 22, crackle: 60 };

function burst(l: Launch, index: number, gentle: boolean): Particle[] {
  const rnd = mulberry32(index * 7919 + 13);
  // Gentle (reduced motion): fewer, slower, longer-lived particles. Never an empty sky.
  const n = Math.max(6, Math.round(COUNT[l.kind] * l.size * (gentle ? 0.5 : 1)));
  const ps: Particle[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (l.kind === 'ring' ? 0 : rnd() * 0.3);
    let speed = BURST_SPEED.min + rnd() * (BURST_SPEED.max - BURST_SPEED.min);
    let life = BURST_LIFE.min + rnd() * (BURST_LIFE.max - BURST_LIFE.min);
    let trail = false;
    switch (l.kind) {
      case 'ring': speed = BURST_SPEED.max; break;
      case 'willow': life = 4200; trail = true; break;
      case 'chrysanthemum': speed = 0.00004 + rnd() * 0.00005; trail = true; life = 3200 + rnd() * 800; break;
      case 'palm': speed = 0.00007 + rnd() * 0.00002; trail = true; life = 4000; break;
      case 'crackle': speed = 0.00002 + rnd() * 0.00004; life = 1200 + rnd() * 1200; break;
      default: break;
    }
    speed *= (0.6 + 0.4 * l.size) * (gentle ? GENTLE_SPEED_FACTOR : 1);
    if (gentle) life *= GENTLE_LIFE_FACTOR;
    ps.push({
      x: l.x, y: l.y, px: l.x, py: l.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
      age: 0, life, color: l.color, trail,
    });
  }
  return ps;
}

export function createEngine(script: Launch[], opts: { cap?: number; gentle?: boolean } = {}) {
  const cap = opts.cap ?? MAX_PARTICLES;
  const gentle = opts.gentle ?? false;
  let sim = 0; // ms simulated so far
  let next = 0; // next launch index
  let ps: Particle[] = [];

  /** Shells are derived from the simulated clock and the script, so scrub, resync and mid-show joins stay exact. */
  function shells(): Shell[] {
    const out: Shell[] = [];
    for (let i = next; i < script.length; i++) {
      const l = script[i];
      if (l.t - RISE_MAX_MS > sim) break; // sorted: nothing later has started rising
      const start = Math.max(0, l.t - riseMs(i));
      if (sim < start || sim > l.t) continue;
      const at = (s: number) => {
        const f = Math.min(1, Math.max(0, (s - start) / Math.max(1, l.t - start)));
        return { f, y: 1 + (l.y - 1) * (1 - Math.pow(1 - f, 3)) };
      };
      const cur = at(sim);
      out.push({ x: l.x, y: cur.y, py: at(Math.max(start, sim - STEP_MS * 3)).y, progress: cur.f, color: l.color, gentle });
    }
    return out;
  }

  function step() {
    sim += STEP_MS;
    while (next < script.length && script[next].t < sim) {
      for (const p of burst(script[next], next, gentle)) {
        if (ps.length >= cap) break;
        ps.push(p);
      }
      next++;
    }
    for (const p of ps) {
      p.px = p.x; p.py = p.y;
      p.vy += GRAVITY * STEP_MS * (p.trail ? 1.6 : 1);
      p.vx *= 0.995; p.vy *= 0.995;
      p.x += p.vx * STEP_MS; p.y += p.vy * STEP_MS;
      p.age += STEP_MS;
    }
    ps = ps.filter((p) => p.age < p.life);
  }

  /** Jump to tMs without replaying bursts that have already died (tab hidden, or the test clock moved). */
  function resync(tMs: number) {
    if (tMs < sim) { sim = 0; next = 0; ps = []; } // the clock went backwards (test-mode scrub)
    if (tMs - sim > MAX_LIFE_MS) {
      sim = Math.floor((tMs - MAX_LIFE_MS) / STEP_MS) * STEP_MS;
      next = 0;
      while (next < script.length && script[next].t < sim) next++;
      ps = [];
    }
  }

  return {
    /** Advance deterministically until the simulation clock reaches tMs, resyncing after big jumps. */
    stepTo(tMs: number) {
      resync(tMs);
      while (sim + STEP_MS <= tMs) step();
    },
    resync,
    particles: (): Particle[] => ps,
    shells,
    /** True when no particle is alive and no shell is rising. */
    isEmpty: () => ps.length === 0 && shells().length === 0,
    time: () => sim,
  };
}
