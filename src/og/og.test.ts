// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { ALT, CAPTION, DESCRIPTION, SITE_ORIGIN, TITLE, fitText, measureTextWidth, requireTool } from '../../scripts/og-shared.mjs';
import { renderOgImage } from '../../scripts/make-og-image.mjs';
import { VIDEO, captionOpacity } from '../../scripts/make-og-video.mjs';

const root = resolve(__dirname, '../..');
const html = readFileSync(resolve(root, 'index.html'), 'utf8');

function metaContent(prop: string): string | null {
  for (const m of html.matchAll(/<meta\s+([^>]*?)\/?>/g)) {
    const attrs = Object.fromEntries([...m[1].matchAll(/([\w:-]+)="([^"]*)"/g)].map((a) => [a[1], a[2]]));
    if (attrs.property === prop || attrs.name === prop) return attrs.content ?? null;
  }
  return null;
}

describe('og tags', () => {
  it('has core OG tags (AC1)', () => {
    expect(metaContent('og:title')).toBe("Happy New Year's Eve from Sydney, Australia!");
    expect(metaContent('og:description')).toBe('Countdown to midnight and may all your resolutions come through.');
    expect(metaContent('og:type')).toBe('website');
    expect(metaContent('og:url')).toBe('https://instantiate-sandbox.github.io/new-years-eve/');
    expect(metaContent('og:site_name')).toBeTruthy();
    expect(metaContent('description')).toBe(DESCRIPTION);
    expect(TITLE).toBe("Happy New Year's Eve from Sydney, Australia!");
  });
  it('has image tags (AC2)', () => {
    expect(metaContent('og:image')).toBe(`${SITE_ORIGIN}/og-image.png`);
    expect(metaContent('og:image:type')).toBe('image/png');
    expect(metaContent('og:image:width')).toBe('1200');
    expect(metaContent('og:image:height')).toBe('630');
    expect(metaContent('og:image:alt')).toBe(ALT);
    expect(ALT).toBe("Fireworks over Sydney Harbour and the Opera House at night, with the words Happy New Year's Eve from Sydney, Australia!");
  });
  it('has video tags (AC3)', () => {
    expect(metaContent('og:video')).toBe(`${SITE_ORIGIN}/og-video.mp4`);
    expect(metaContent('og:video:secure_url')).toBe(`${SITE_ORIGIN}/og-video.mp4`);
    expect(metaContent('og:video:type')).toBe('video/mp4');
    expect(metaContent('og:video:width')).toBe('1280');
    expect(metaContent('og:video:height')).toBe('720');
  });
  it('has twitter tags (AC4)', () => {
    expect(metaContent('twitter:card')).toBe('summary_large_image');
    expect(metaContent('twitter:title')).toBe(metaContent('og:title'));
    expect(metaContent('twitter:description')).toBe(metaContent('og:description'));
    expect(metaContent('twitter:image')).toBe(metaContent('og:image'));
    expect(metaContent('twitter:image:alt')).toBe(metaContent('og:image:alt'));
  });
});

describe('og image', () => {
  it('is a 1200x630 PNG under 500 KB (AC5)', () => {
    const p = resolve(root, 'public/og-image.png');
    const b = readFileSync(p);
    expect(b.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
    expect(b.readUInt32BE(16)).toBe(1200);
    expect(b.readUInt32BE(20)).toBe(630);
    expect(statSync(p).size).toBeLessThan(500 * 1024);
  });
  it('renders deterministically (AC8)', async () => {
    const [a, b] = [await renderOgImage(), await renderOgImage()];
    expect(a.equals(b)).toBe(true);
    expect(a.equals(readFileSync(resolve(root, 'public/og-image.png')))).toBe(true);
  });
  it('uses the exact caption (AC9)', () => {
    expect(CAPTION).toBe("Happy New Year's Eve, and may all your resolutions come through");
  });
  it('requireTool names the missing tool (AC8)', async () => {
    await expect(requireTool('ffmpeg-static', async () => { throw new Error('nope'); })).rejects.toThrow(/Missing required tool: ffmpeg-static/);
  });
});

function boxes(buf: Buffer, start = 0, end = buf.length) {
  const out: { type: string; start: number; end: number }[] = [];
  let o = start;
  while (o + 8 <= end) {
    let size = buf.readUInt32BE(o);
    if (size === 1) size = Number(buf.readBigUInt64BE(o + 8));
    if (size < 8) break;
    out.push({ type: buf.toString('latin1', o + 4, o + 8), start: o, end: o + size });
    o += size;
  }
  return out;
}

describe('og video', () => {
  const p = resolve(root, 'public/og-video.mp4');
  it('caption timing (AC9)', () => {
    expect(captionOpacity(0)).toBe(0);
    expect(captionOpacity(5.0)).toBe(0);
    expect(captionOpacity(7.9)).toBe(1);
    expect(VIDEO).toMatchObject({ fps: 30, seconds: 8, width: 1280, height: 720 });
  });
  it('is a faststart H.264 MP4 without audio, <= 2 MB (AC6)', () => {
    const b = readFileSync(p);
    const top = boxes(b);
    expect(top[0].type).toBe('ftyp');
    const moov = top.find((x) => x.type === 'moov')!;
    const mdat = top.find((x) => x.type === 'mdat')!;
    expect(moov.start).toBeLessThan(mdat.start);
    const s = b.toString('latin1', moov.start, moov.end);
    const mvhd = b.indexOf('mvhd', moov.start) + 4;
    const timescale = b.readUInt32BE(mvhd + 12);
    const duration = b.readUInt32BE(mvhd + 16);
    expect(duration / timescale).toBeLessThanOrEqual(9);
    expect(s).toContain('avc1');
    const avc = b.indexOf('avc1', moov.start);
    expect(b.readUInt16BE(avc + 4 + 24)).toBe(1280);
    expect(b.readUInt16BE(avc + 4 + 26)).toBe(720);
    expect(s).not.toContain('soun');
    expect(statSync(p).size).toBeLessThanOrEqual(2 * 1024 * 1024);
  });
});

describe('build output (AC7)', () => {
  it('every tag asset URL maps to a file in public/ (and dist/ if built)', () => {
    const urls = ['og:image', 'og:video', 'og:video:secure_url', 'twitter:image'].map((p) => metaContent(p)!);
    for (const u of urls) {
      expect(u.startsWith(`${SITE_ORIGIN}/`)).toBe(true);
      const rel = u.slice(SITE_ORIGIN.length + 1);
      expect(existsSync(resolve(root, 'public', rel))).toBe(true);
      if (existsSync(resolve(root, 'dist'))) expect(existsSync(resolve(root, 'dist', rel))).toBe(true);
    }
  });
});

describe('text layout (AC7)', () => {
  it('title and caption fit inside the frame', () => {
    const t = fitText(TITLE, { maxWidth: 1152, fontSize: 48, minFontSize: 40, maxLines: 2 });
    const c = fitText(CAPTION, { maxWidth: 1152, fontSize: 40, minFontSize: 28, maxLines: 1 });
    expect(t.lines.length).toBeLessThanOrEqual(2);
    expect(c.lines.length).toBe(1);
    for (const [r, l] of [[t, t.lines], [c, c.lines]] as const) {
      for (const line of l) expect(measureTextWidth(line, r.fontSize)).toBeLessThanOrEqual(1152);
    }
  });
});

describe('no stale wording (AC8)', () => {
  it('old phrase is gone from html, scripts and src', () => {
    const files = [resolve(root, 'index.html')];
    for (const f of readdirSync(resolve(root, 'scripts'))) if (f.endsWith('.mjs')) files.push(resolve(root, 'scripts', f));
    const walk = (d: string) => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const p = resolve(d, e.name);
        if (e.isDirectory()) walk(p);
        else if (/\.tsx?$/.test(e.name) && e.name !== 'og.test.ts') files.push(p);
      }
    };
    walk(resolve(root, 'src'));
    for (const f of files) expect(readFileSync(f, 'utf8'), f).not.toContain('Happy New Year from Sydney Harbour');
  });
});
