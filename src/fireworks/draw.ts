import type { Particle } from './engine';

export function draw(ctx: CanvasRenderingContext2D, particles: Particle[], reduced: boolean, w = ctx.canvas.width, h = ctx.canvas.height) {
  ctx.clearRect(0, 0, w, h);
  for (const p of particles) {
    const k = 1 - p.age / p.life;
    // Reduced motion: no sparkle flicker, only a slow fade glow.
    ctx.globalAlpha = reduced ? Math.min(1, k * 0.6) : Math.max(0, k);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x * w, p.y * h, reduced ? 4 : p.trail ? 2.5 : 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
