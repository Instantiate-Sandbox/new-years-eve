import type { Particle } from './engine';

/** Instantiate brand firework colours: electric, soft blue, ember, emerald and white (see brand.css). */
export const FIREWORK_COLORS = ['#3b74ff', '#8dabff', '#f6956b', '#20c588', '#ffffff'];

/** Draws normalised particles onto the canvas. `dpr` scales sprite sizes for high-density screens. */
export function draw(ctx: CanvasRenderingContext2D, particles: Particle[], reduced: boolean, dpr = 1) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  for (const p of particles) {
    const k = Math.max(0, 1 - p.age / p.life);
    // Reduced motion: no sparkle flicker, only a slow fade glow.
    const sparkle = reduced || k > 0.35 ? 1 : 0.55 + 0.45 * Math.sin(p.age * 0.06);
    const alpha = reduced ? Math.min(1, k * 0.6) : Math.min(1, k * 1.2) * sparkle;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.strokeStyle = p.color;
    const x = p.x * w;
    const y = p.y * h;
    if (p.trail && !reduced) {
      ctx.lineWidth = 1.6 * dpr;
      ctx.beginPath();
      ctx.moveTo(p.px * w, p.py * h);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    const r = (reduced ? 3.5 : 1.6 + k * 1.4) * dpr;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    if (!reduced && k > 0.5) {
      ctx.globalAlpha = alpha * 0.18;
      ctx.beginPath();
      ctx.arc(x, y, r * 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
