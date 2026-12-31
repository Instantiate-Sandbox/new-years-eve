import type { Launch } from './script';
import { mulberry32 } from './script';

export const STEP_MS = 16;
export const MAX_PARTICLES = 2500;
export const reducedCap = Math.floor(MAX_PARTICLES * 0.4);
export type Particle = { x: number; y: number; px: number; py: number; vx: number; vy: number; age: number; life: number; color: string; trail: boolean };

const GRAVITY = 0.00002; // normalised units per ms^2
const COUNT: Record<Launch['kind'], number> = { peony: 36, willow: 28, ring: 32, chrysanthemum: 52, palm: 22, crackle: 60 };

function burst(l: Launch, index: number): Particle[] {
  const rnd = mulberry32(index * 7919 + 13);
  const n = Math.max(6, Math.round(COUNT[l.kind] * l.size));
  const ps: Particle[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (l.kind === 'ring' ? 0 : rnd() * 0.3);
    let speed = 0.00008 + rnd() * 0.00016;
    let life = 2000 + rnd() * 800;
    let trail = false;
    switch (l.kind) {
      case 'ring': speed = 0.00022; break;
      case 'willow': life = 3200; trail = true; break;
      case 'chrysanthemum': speed = 0.00012 + rnd() * 0.00012; trail = true; life = 2400 + rnd() * 600; break;
      case 'palm': speed = 0.00018 + rnd() * 0.00006; trail = true; life = 3000; break;
      case 'crackle': speed = 0.00005 + rnd() * 0.0001; life = 700 + rnd() * 900; break;
      default: break;
    }
    speed *= 0.6 + 0.4 * l.size;
    ps.push({
      x: l.x, y: l.y, px: l.x, py: l.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
      age: 0, life, color: l.color, trail,
    });
  }
  return ps;
}

export function createEngine(script: Launch[], opts: { cap?: number } = {}) {
  const cap = opts.cap ?? MAX_PARTICLES;
  let sim = 0; // ms simulated so far
  let next = 0; // next launch index
  let ps: Particle[] = [];

  function step() {
    sim += STEP_MS;
    while (next < script.length && script[next].t < sim) {
      for (const p of burst(script[next], next)) {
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

  return {
    /** Advance deterministically until the simulation clock reaches tMs. Never goes backwards. */
    stepTo(tMs: number) {
      while (sim + STEP_MS <= tMs) step();
    },
    particles: (): Particle[] => ps,
    time: () => sim,
  };
}
