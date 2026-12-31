import type { Launch } from './script';
import { mulberry32 } from './script';

export const STEP_MS = 16;
export type Particle = { x: number; y: number; vx: number; vy: number; age: number; life: number; color: string; trail: boolean };

const GRAVITY = 0.00002; // normalised units per ms^2
const COUNT: Record<Launch['kind'], number> = { peony: 36, willow: 28, ring: 32 };

function burst(l: Launch, index: number): Particle[] {
  const rnd = mulberry32(index * 7919 + 13);
  const n = COUNT[l.kind];
  const ps: Particle[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (l.kind === 'ring' ? 0 : rnd() * 0.3);
    const speed = l.kind === 'ring' ? 0.00022 : 0.00008 + rnd() * 0.00016;
    ps.push({
      x: l.x, y: l.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
      age: 0, life: l.kind === 'willow' ? 3200 : 2000 + rnd() * 800, color: l.color, trail: l.kind === 'willow',
    });
  }
  return ps;
}

export function createEngine(script: Launch[]) {
  let sim = 0; // ms simulated so far
  let next = 0; // next launch index
  let ps: Particle[] = [];

  function step() {
    sim += STEP_MS;
    while (next < script.length && script[next].t < sim) {
      ps.push(...burst(script[next], next));
      next++;
    }
    for (const p of ps) {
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
