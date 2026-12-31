# Share preview "Happy New Year's Eve from Sydney, Australia!" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (strategy: inline) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Change the share preview (OG/Twitter tags, PNG still, MP4) wording to "Happy New Year's Eve from Sydney, Australia!" without clipped text.

**Architecture:** `scripts/og-shared.mjs` stays the single source of copy. Add a text-fit helper (measure with resvg, wrap title to 2 lines / shrink font) used by `sceneSvg`. Tags in `index.html` and assets regenerated via `pnpm assets:og`.

**Tech Stack:** Node ESM scripts, `@resvg/resvg-js`, `ffmpeg-static`, Vitest, pnpm.

**Spec:** docs/asdlc/work/issue-18/spec.md

## Global Constraints
- Title: `Happy New Year's Eve from Sydney, Australia!` (ASCII apostrophe `'`).
- ALT: `Fireworks over Sydney Harbour and the Opera House at night, with the words Happy New Year's Eve from Sydney, Australia!`
- CAPTION: `Happy New Year's Eve, and may all your resolutions come through`
- Unchanged: artwork, palette, fireworks, video length/size (1280x720, <= 9 s, <= 2 MB, no audio), `og:description`, page `<title>`, `og:site_name`.
- PNG: 1200x630, < 500 KB, byte-deterministic and equal to committed `public/og-image.png`.
- Text must keep >= 24 px margin each side (1200 design grid; video is the same viewBox scaled to 1280).
- Commands: `pnpm lint`, `pnpm test`, `pnpm build`.

## Review Focus
- Apostrophe inside SVG `<text>` must stay valid XML (plain `'` is fine in element text; never inside an attribute).
- Caption (63 chars at 40px) may already exceed the frame: fit it too, not only the title.
- Two-line title must not collide with the gold "Instantiate" mark (x=1170, y=605) or the caption band.
- ffmpeg-static may be unavailable in the worker: do not ship a stale MP4 (see Task 3).
- Stale string elsewhere (README, REQ docs, tests) still saying "Happy New Year from Sydney Harbour".

---

### Task 1: Failing tests

**Files:**
- Modify: `src/og/og.test.ts` (lines ~22, 28, 36, 69 plus new tests)
- Modify: `src/og/scripts.d.ts`

**Interfaces:**
- Produces (declare in `scripts.d.ts`): `measureTextWidth(text: string, fontSize: number): number` and `fitText(text: string, opts: { maxWidth: number; fontSize: number; minFontSize?: number; maxLines?: number }): { lines: string[]; fontSize: number }`, both exported from `og-shared.mjs`.

- [ ] **Step 1:** In `og.test.ts` update the existing assertions to the new strings (AC1-4): `metaContent('og:title')`, `metaContent('twitter:title')`, `TITLE`, both `*:image:alt` tags and `ALT`, `CAPTION`.
- [ ] **Step 2:** Add test `title and caption fit inside the frame (AC7)`: for `fitText(TITLE, {maxWidth: 1152, fontSize: 48, maxLines: 2})` and `fitText(CAPTION, {maxWidth: 1152, fontSize: 40, minFontSize: 28, maxLines: 1})`, assert for every returned line `measureTextWidth(line, fontSize) <= 1152` and `lines.length <= maxLines`. Also assert `measureTextWidth(<longest line of the full title at 48px, 1 line>) > 1152` is NOT required; only the fit property.
- [ ] **Step 3:** Add test `no stale wording (AC8)`: read `index.html`, `scripts/*.mjs`, `src/**/*.ts` (excluding this test file) and assert none contains `Happy New Year from Sydney Harbour`.
- [ ] **Step 4:** Add the two function declarations to `scripts.d.ts`.
- [ ] **Step 5:** Run `pnpm test` and confirm the new/updated tests FAIL. Commit `wip: failing tests for issue 18` (checkpoint, push).

### Task 2: Copy constants, tags and text layout

**Files:**
- Modify: `scripts/og-shared.mjs` (constants at lines 7-10; `sceneSvg` at ~100-115)
- Modify: `index.html` lines 9, 18, 25, 28

- [ ] **Step 1:** Set `TITLE`, `CAPTION`, `ALT` to the Global Constraints values.
- [ ] **Step 2:** Implement `measureTextWidth(text, fontSize)`: build a minimal SVG with one `<text>` (DejaVu Sans Bold, same Resvg font options as `rasterise`, XML-escaped text) and return `new Resvg(svg, opts).getBBox()?.width ?? 0`.
- [ ] **Step 3:** Implement `fitText(text, {maxWidth, fontSize, minFontSize = fontSize, maxLines = 1})`: if the text fits on one line return it; else if `maxLines > 1` split at the word boundary giving the most balanced lines that all fit (keep `fontSize`); else (or if no split fits) reduce font size down to `minFontSize`; throw if nothing fits.
- [ ] **Step 4:** In `sceneSvg`, use `fitText` with `maxWidth: 1152` (24 px margins): title `fontSize 48, minFontSize 40, maxLines 2`, rendered as two `<text>` lines (e.g. y=520 and y=575; shift so the second line sits above the "Instantiate" mark's baseline row, or move the mark to y=615 if they overlap vertically with x overlap; verify by render). Caption `fontSize 40, minFontSize 28, maxLines 1`. XML-escape text via a small `esc()` helper (`&`, `<`, `>`).
- [ ] **Step 5:** Update the four `index.html` tags (`og:title`, `twitter:title`, both alts) to the new strings.
- [ ] **Step 6:** Run `pnpm test`: everything passes except the determinism test (committed PNG is stale). Commit `feat: new year's eve wording and text fit`, push.

### Task 3: Regenerate assets

**Files:**
- Modify (binary): `public/og-image.png`, `public/og-video.mp4`

- [ ] **Step 1:** Run `pnpm assets:og`. If ffmpeg-static cannot run, regenerate only the PNG via `node scripts/make-og-image.mjs`, and record under "Needs human" in progress.md that `public/og-video.mp4` still has the old caption and must be regenerated where ffmpeg works; do not claim AC6 done.
- [ ] **Step 2:** Run `pnpm test` (determinism and MP4 format tests pass). Check the PNG visually is not possible without a viewer; instead read it with the Read tool (images render) to confirm two-line title, no collision with "Instantiate".
- [ ] **Step 3:** Commit `chore: regenerate og image and video`, push.

### Task 4: Docs and full verification

**Files:**
- Modify: `.asdlc/app/requirements/REQ-9-social-share-preview.md` line 6 ("Happy New Year" -> "Happy New Year's Eve from Sydney, Australia!").

- [ ] **Step 1:** Edit REQ-9 wording line.
- [ ] **Step 2:** `grep -rn "Happy New Year from Sydney Harbour" --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.git .` returns nothing outside `docs/asdlc/work/`.
- [ ] **Step 3:** Run `pnpm lint && pnpm test && pnpm build`; confirm `dist/og-image.png` and `dist/og-video.mp4` exist. Commit `docs: update REQ-9 wording`, push.

## Self-review
AC1-4 -> Tasks 1-2; AC5-6 -> Task 3; AC7 -> Tasks 1-2; AC8 -> Tasks 1, 4; AC9 -> Task 4. Signatures match across tasks.
