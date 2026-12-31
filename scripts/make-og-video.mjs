import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { CAPTION, rasterise, requireTool, sceneSvg } from './og-shared.mjs';

export const VIDEO = { fps: 30, seconds: 8, width: 1280, height: 720 };
const CRF = '30';

export function captionOpacity(t) {
  if (t < 5.3) return 0;
  if (t >= 6) return 1;
  return (t - 5.3) / 0.7;
}

export async function renderVideo(outPath) {
  const ffmpeg = (await requireTool('ffmpeg-static', async () => {
    const mod = await import('ffmpeg-static');
    if (!mod.default) throw new Error('no ffmpeg binary downloaded');
    return mod.default;
  }));
  const args = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(VIDEO.fps), '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', CRF, '-preset', 'slow', '-movflags', '+faststart', '-an', outPath];
  const proc = spawn(ffmpeg, args, { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((resolve, reject) => {
    proc.on('error', reject);
    proc.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited with code ${code}`))));
  });
  const n = VIDEO.fps * VIDEO.seconds;
  for (let i = 0; i < n; i++) {
    const t = i / VIDEO.fps;
    const op = captionOpacity(t);
    const svg = sceneSvg({ width: VIDEO.width, height: VIDEO.height, t, caption: op > 0 ? CAPTION : undefined, captionOpacity: op, withTitle: false });
    if (!proc.stdin.write(rasterise(svg, VIDEO.width))) await new Promise((r) => proc.stdin.once('drain', r));
  }
  proc.stdin.end();
  await done;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    await renderVideo(fileURLToPath(new URL('../public/og-video.mp4', import.meta.url)));
    console.log('wrote public/og-video.mp4');
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
