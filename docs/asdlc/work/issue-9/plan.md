# Social share preview Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (strategy: inline) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Shared links show an on-brand 1200x630 PNG and an 8 s silent MP4 via OG and Twitter tags.

**Architecture:** Static tags in `index.html`. Two committed generator scripts (`scripts/`) build SVG scenes with a shared module, rasterise with `@resvg/resvg-js`, and (video) pipe PNG frames to `ffmpeg-static`. Outputs live in `public/` and Vite copies them to `dist/`.

**Tech Stack:** Vite 8, vitest 5 (jsdom), pnpm, Node ESM `.mjs` scripts, `@resvg/resvg-js`, `ffmpeg-static` (dev only).

**Spec:** `docs/asdlc/work/issue-9/spec.md`

## Global Constraints
- Origin `https://new-years-eve.instantiate.app`; tag URLs absolute https, written literally in `index.html`.
- Title "Happy New Year from Sydney Harbour"; description "Countdown to midnight and may all your resolutions come through."
- Palette: navy #0b1030, indigo #2a2f7a, gold #ffb347, pink #ff4f8b, text #f4f4ff.
- PNG 1200x630, < 500 KB. MP4 8 s (<= 9 s), 1280x720, 30 fps, H.264 yuv420p, faststart, no audio, <= 2 MB.
- Caption exactly "Happy New Year, and may all your resolutions come through", >= 48 px, last third of video.
- Alt: "Fireworks over Sydney Harbour and the Opera House at night, with the words Happy New Year".
- Dev dependencies only; no generators in CI or `pnpm build`; no personal data (no requester email) in assets/tags.
- No changes to `src/` UI, `.github/workflows/**` (protected), or `repo.yaml`.
- Run commands: `pnpm test`, `pnpm lint`, `pnpm build`.

## Review Focus
- `base: '/new-years-eve/'` + GitHub Pages deploy vs root-domain URLs: assets resolve at `/new-years-eve/og-image.png` on Pages, so tags may 404 until a custom domain serves the root. Test pins URL-to-file mapping; flagged in progress.md Needs human.
- `ffmpeg-static`/resvg binary download blocked by proxy: scripts must exit non-zero with a clear message (tested via helper).
- Missing system fonts: text must render identically with no system fonts (use `loadSystemFonts: false` plus a bundled font file, or text-to-path).
- Video over 2 MB because fireworks are high-entropy: size test fails loudly; tune CRF/particle count, not resolution.
- Non-deterministic PNG (random seed, timestamps): seeded PRNG only, test renders twice.

## File Structure
- `index.html` modify: meta tags.
- `scripts/og-shared.mjs` create: constants (`SITE_ORIGIN`, `TITLE`, `CAPTION`, palette), seeded PRNG, SVG builders, `requireTool`.
- `scripts/make-og-image.mjs`, `scripts/make-og-video.mjs` create.
- `scripts/fonts/` create: bundled OFL font (e.g. Inter or similar), licence noted in `CREDITS.md`.
- `public/og-image.png`, `public/og-video.mp4` create (generated).
- `src/og/og.test.ts` create: all tests (vitest includes `src/**`; import scripts via relative `../../scripts/*.mjs`; add `// @vitest-environment node` and `allowJs`/declaration shim `src/og/scripts.d.ts` if `pnpm lint` complains).
- `package.json` modify: dev deps, `assets:og` script.

---

### Task 1: Meta tags (AC1-4)

**Files:** Modify `index.html`; Test `src/og/og.test.ts`

**Interfaces:** Produces test helper `metaContent(prop: string): string | null` reading `index.html` via `fs` + `DOMParser` (matches `property` or `name`).

- [ ] **Step 1:** Write tests `og tags` asserting every AC1-4 value from the spec (title, description, type `website`, url `https://new-years-eve.instantiate.app/`, site_name non-empty, image/video URLs `https://new-years-eve.instantiate.app/og-image.png` and `/og-video.mp4`, types, 1200/630, 1280/720, `og:image:alt` equals alt constant, twitter card `summary_large_image`, twitter title/description/image/alt equal OG).
- [ ] **Step 2:** Run `pnpm test src/og` → FAIL.
- [ ] **Step 3:** Add the tags inside `<head>` of `index.html`, plus `<meta name="description">` with the same description.
- [ ] **Step 4:** Run `pnpm test src/og` → PASS.
- [ ] **Step 5:** `git commit -m "feat: add Open Graph and Twitter card tags"`

### Task 2: Shared module and PNG generator (AC5, AC8, AC9 helpers)

**Files:** Create `scripts/og-shared.mjs`, `scripts/make-og-image.mjs`, `scripts/fonts/*`, `public/og-image.png`; Modify `package.json`, `CREDITS.md`; Test `src/og/og.test.ts`

**Interfaces:**
- Produces `og-shared.mjs`: `export const CAPTION`, `TITLE`, `SITE_ORIGIN`, `PALETTE`; `mulberry32(seed: number): () => number`; `fireworksSvg(rand, t: number, w: number, h: number): string` (bursts at time t, deterministic); `sceneSvg({width, height, t, caption?: string, withTitle: boolean}): string`; `requireTool(name: string, loader: () => Promise<unknown>): Promise<unknown>` throws `Error` with message `Missing required tool: <name>. Run pnpm install ...`.
- Produces `make-og-image.mjs`: `export async function renderOgImage(): Promise<Buffer>` and a main guard that writes `public/og-image.png`.

- [ ] **Step 1:** Tests: `og-image.png` header is PNG (signature, IHDR 1200x630), size < 500 KB; `renderOgImage()` twice gives equal Buffers; `CAPTION === 'Happy New Year, and may all your resolutions come through'`; `requireTool` rejects with message containing the tool name when loader throws.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** `pnpm add -D @resvg/resvg-js ffmpeg-static`; if install is blocked, stop and record under Needs human. Add `"assets:og": "node scripts/make-og-image.mjs && node scripts/make-og-video.mjs"`. Implement shared module and `renderOgImage` (night gradient, water with reflections, Opera House shapes copied from `src/assets/panels/opera-house.svg`, bursts, title, logo from `src/assets/logo.svg`). Resvg with `font: {loadSystemFonts: false, fontFiles: [...]}`. Add font credit to `CREDITS.md`.
- [ ] **Step 4:** `node scripts/make-og-image.mjs`; run twice and `sha256sum` equal; if > 500 KB reduce detail. Run `pnpm test src/og` → PASS.
- [ ] **Step 5:** Commit `feat: generate og-image.png`.

### Task 3: Video generator (AC6, AC9)

**Files:** Create `scripts/make-og-video.mjs`, `public/og-video.mp4`; Test `src/og/og.test.ts`

**Interfaces:**
- Consumes `sceneSvg`, `CAPTION`, `requireTool` from Task 2.
- Produces `export const VIDEO = {fps: 30, seconds: 8, width: 1280, height: 720}`, `export function captionOpacity(t: number): number` (0 before 5.3 s, fades in to 1 by 6 s, stays 1), `export async function renderVideo(outPath: string): Promise<void>`.

- [ ] **Step 1:** Tests: `captionOpacity(0)=0`, `captionOpacity(5.0)=0`, `captionOpacity(7.9)=1`; MP4 box parser in plain Node: `ftyp` first, `moov` offset < `mdat` offset, `mvhd` duration/timescale <= 9 s, `avc1` sample entry with 1280x720, no `soun` handler, file size <= 2 MB.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement `renderVideo`: render 240 frames with resvg, pipe PNGs to `ffmpeg -f image2pipe -framerate 30 -i - -c:v libx264 -pix_fmt yuv420p -crf <tuned> -movflags +faststart -an`. Tune CRF/particle count to fit 2 MB at 1280x720 (do not drop resolution; if impossible, Needs human). Main guard writes `public/og-video.mp4`.
- [ ] **Step 4:** `pnpm assets:og`; `pnpm test src/og` → PASS.
- [ ] **Step 5:** Commit `feat: generate og-video.mp4`.

### Task 4: Build output, docs, full checks (AC7, AC10)

**Files:** Modify `README.md`; Test `src/og/og.test.ts`

- [ ] **Step 1:** Test `build output`: for every absolute og/twitter asset URL, strip `SITE_ORIGIN`, then the file exists under `public/` (and, if `dist/` exists, under `dist/`; the test does not run the build itself). Run → PASS since assets exist.
- [ ] **Step 2:** Run `pnpm build`; confirm `dist/og-image.png` and `dist/og-video.mp4`. Run `pnpm lint && pnpm test && pnpm build`, all green.
- [ ] **Step 3:** README: short "Share preview assets" section (`pnpm assets:og`, outputs committed, URL-base caveat for Pages vs custom domain).
- [ ] **Step 4:** Commit `docs: document share preview assets`.

## Needs human (carry into progress.md)
- Deployment: `pages.yml` deploys to GitHub Pages under `/new-years-eve/`; tags use root domain `new-years-eve.instantiate.app` per Q1.2. Confirm the custom domain serves the root, or tags must become `/new-years-eve/og-*.`.
- Visual quality of PNG/MP4 can't be viewed here; reviewer should open them.
