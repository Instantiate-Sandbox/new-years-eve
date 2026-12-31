import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { rasterise, sceneSvg } from './og-shared.mjs';

export async function renderOgImage() {
  return rasterise(sceneSvg({ width: 1200, height: 630, t: 3.3, withTitle: true }), 1200);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    writeFileSync(new URL('../public/og-image.png', import.meta.url), await renderOgImage());
    console.log('wrote public/og-image.png');
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
