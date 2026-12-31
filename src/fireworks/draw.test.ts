import { describe, it, expect, vi } from 'vitest';
import { draw } from './draw';
import type { Particle, Shell } from './engine';

function mockCtx() {
  const alphas: number[] = [];
  const ctx: Record<string, unknown> = { canvas: { width: 200, height: 100 } };
  for (const m of ['clearRect', 'save', 'restore', 'beginPath', 'moveTo', 'lineTo', 'stroke', 'fill', 'arc', 'addColorStop']) ctx[m] = vi.fn();
  ctx.createLinearGradient = vi.fn(() => ({ addColorStop: vi.fn() }));
  Object.defineProperty(ctx, 'globalAlpha', { set: (v: number) => alphas.push(v), get: () => alphas[alphas.length - 1] ?? 1 });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, raw: ctx as Record<string, ReturnType<typeof vi.fn>>, alphas };
}
const P = (o: Partial<Particle> = {}): Particle => ({ x: 0.5, y: 0.4, px: 0.49, py: 0.39, vx: 0, vy: 0, age: 0, life: 3000, color: '#fff', trail: false, ...o });
const S: Shell = { x: 0.5, y: 0.7, py: 0.72, progress: 0.4, color: '#fff', gentle: false };

describe('draw', () => {
  it('draws a tail for each shell', () => {
    const { ctx, raw } = mockCtx();
    draw(ctx, [], false, 1, [S, { ...S, x: 0.2 }]);
    expect(raw.createLinearGradient).toHaveBeenCalledTimes(2);
    expect(raw.stroke).toHaveBeenCalledTimes(2);
  });
  it('trail particle draws a line', () => {
    const { ctx, raw } = mockCtx();
    draw(ctx, [P({ trail: true })], false);
    expect(raw.moveTo).toHaveBeenCalled(); expect(raw.lineTo).toHaveBeenCalled(); expect(raw.stroke).toHaveBeenCalled();
  });
  it('young particle draws a glow circle larger than the core', () => {
    const { ctx, raw } = mockCtx();
    draw(ctx, [P()], false);
    const radii = raw.arc.mock.calls.map((c) => c[2] as number);
    expect(radii).toHaveLength(2);
    expect(radii[1]).toBeGreaterThan(radii[0]);
  });
  it('alpha is 0 at end of life', () => {
    const { ctx, alphas } = mockCtx();
    draw(ctx, [P({ age: 3000 })], false);
    expect(alphas.length).toBeGreaterThan(0);
    expect(Math.max(...alphas)).toBe(0);
  });
  it('reduced: no trail stroke and constant alpha', () => {
    const a = mockCtx(); const b = mockCtx();
    draw(a.ctx, [P({ trail: true, age: 100 })], true);
    draw(b.ctx, [P({ trail: true, age: 100 })], true);
    expect(a.raw.stroke).not.toHaveBeenCalled();
    expect(a.alphas).toEqual(b.alphas);
  });
  it('reduced shell is a soft circle without a tail line', () => {
    const { ctx, raw } = mockCtx();
    draw(ctx, [], true, 1, [S]);
    expect(raw.stroke).not.toHaveBeenCalled();
    expect(raw.arc).toHaveBeenCalledTimes(1);
  });
});
