import type { Particle, Shell } from './engine';

/** Instantiate brand firework colours: electric, soft blue, ember, emerald and white (see brand.css). */
export const FIREWORK_COLORS = ['#3b74ff', '#8dabff', '#f6956b', '#20c588', '#ffffff'];

/** Draws normalised particles onto the canvas. `dpr` scales sprite sizes for high-density screens. */
export function draw(ctx: CanvasRenderingContext2D, particles: Particle[], reduced: boolean, dpr = 1, shells: Shell[] = []) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  for (const sh of shells) {
    const x = sh.x * w;
    const y = sh.y * h;
    ctx.fillStyle = sh.color;
    if (reduced || sh.gentle) {
      // Simple soft shell: one dim circle, no tail.
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.arc(x, y, 4 * dpr, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    const tailY = Math.min(h, sh.py * h + (sh.py - sh.y) * h * 3);
    const g = ctx.createLinearGradient(x, y, x, tailY);
    g?.addColorStop(0, sh.color);
    g?.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = g ?? sh.color;
    ctx.lineWidth = 2 * dpr;
    ctx.beginPath();
    ctx.moveTo(x, tailY);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(x, y, 2.2 * dpr, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const p of particles) {
    const k = Math.max(0, 1 - p.age / p.life);
    // Reduced motion: no sparkle flicker, only a slow fade glow.
    const sparkle = reduced || k > 0.35 ? 1 : 0.55 + 0.45 * Math.sin(p.age * 0.06);
    // Ease the fade: quadratic near the end so alpha reaches 0 at end of life.
    const fade = k < 0.4 ? (k / 0.4) ** 2 : 1;
    const alpha = reduced ? Math.min(1, k * 0.6) : Math.min(1, k * 1.2) * sparkle * fade;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.strokeStyle = p.color;
    const x = p.x * w;
    const y = p.y * h;
    if (p.trail && !reduced) {
      ctx.lineWidth = (1 + k) * dpr;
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
