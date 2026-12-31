# Spec: issue 18 · Share preview says "Happy New Year's Eve from Sydney, Australia!"

Amends REQ-9-social-share-preview (no new REQ). Answers in qa.md accepted all proposed defaults.

## Goal
The social share preview (Open Graph / Twitter card tags, the PNG still and the MP4 video) must read
"Happy New Year's Eve from Sydney, Australia!" instead of "Happy New Year from Sydney Harbour". The in-image caption and
alt text change to match. The artwork (Opera House and harbour fireworks) is unchanged.

## Scope
- `scripts/og-shared.mjs`: `TITLE`, `CAPTION`, `ALT` constants (single source for the generators); title layout so
  the longer text is not clipped.
- `index.html`: `og:title`, `twitter:title`, `og:image:alt`, `twitter:image:alt` (lines 9, 18, 25, 28).
- Regenerate `public/og-image.png` and `public/og-video.mp4` via `pnpm assets:og`.
- `src/og/og.test.ts`: update the asserted wording.
- `.asdlc/app/requirements/REQ-9-social-share-preview.md`: update the wording line (Happy New Year -> Happy New Year's Eve from Sydney, Australia!).

## Non-goals
- No change to artwork, palette, fireworks, video length/size, `og:description`/`description`, page `<title>`, or
  `og:site_name`.
- No change to the app UI itself.

## Acceptance criteria
1. Given index.html, when parsed, then `og:title` and `twitter:title` both equal `Happy New Year's Eve from Sydney, Australia!`.
2. Given `TITLE` exported from og-shared.mjs, then it equals that same string (exact apostrophe `'`, as used in the page `<title>`), so the tags and the image can't drift.
3. Given index.html, then `og:image:alt` and `twitter:image:alt` equal `Fireworks over Sydney Harbour and the Opera House at night, with the words Happy New Year's Eve from Sydney, Australia!`, and `ALT` equals that string.
4. Given `CAPTION`, then it equals `Happy New Year's Eve, and may all your resolutions come through`, and the video caption uses it.
5. Given `renderOgImage()`, when run twice, then output is byte-identical to each other and to the committed `public/og-image.png` (regenerated; existing determinism test), still 1200x630 PNG under 500 KB.
6. Given the committed `public/og-video.mp4`, then it still passes the existing format checks (faststart H.264, 1280x720, no audio, <= 9 s, <= 2 MB) and was regenerated from the new `CAPTION`.
7. Given the scene SVG at 1200x630 (still) and at the 1280x720 video size, when the title/caption text is laid out, then its estimated rendered width fits inside the frame with a margin (>= 24 px each side): the title wraps onto two lines or its font size is reduced as needed. Testable via a measured text width using resvg's `getBBox` on the text, or a layout helper that returns font size/lines.
8. Given the repo sources (index.html, scripts/, src/, public text), when searched, then the string "Happy New Year from Sydney Harbour" no longer appears; the only "Sydney Harbour" left is in alt text describing the scene.
9. Given `pnpm lint`, `pnpm test` and `pnpm build`, then all pass and the built `dist/` contains both regenerated assets.

## UX notes
No in-app screens change. Share card: title in the lower band of the image (white, 48px today), gold "Instantiate"
mark bottom right, which must not collide with a two-line title. In the video, the title is not drawn (`withTitle: false`);
only the caption fades in after ~5 s, so only the caption width needs checking there. No empty/error/loading states.

## Data and API changes
None. Static assets and meta tags only. No migration.

## Security and privacy
None. No new external requests, no personal data. The apostrophe is plain ASCII inside double-quoted attributes, so no
escaping issue; the SVG text must XML-escape it (`&apos;` or keep as `'` inside element text, which is valid).

## Risks and open assumptions
- Binary asset regeneration needs the toolchain (`@resvg/resvg-js`, `ffmpeg-static`). If ffmpeg-static can't run in the
  worker, the PNG can still be regenerated but the MP4 cannot: flag under Needs human rather than ship a stale video.
- MP4 encoding may not be byte-deterministic across machines; tests only check format, not bytes, so that is fine.
- The 44-character title at 48px DejaVu Sans Bold is wider than 1200 px, so a layout change is required (AC7), not just a string swap.
- Social platforms cache previews; already-shared links may keep the old card until re-scraped (out of our control).

## Repos touched and order of work
Only Instantiate-Sandbox/new-years-eve:
1. Update tests first (AC1-4, 7, 8), see them fail.
2. Update constants + title layout in og-shared.mjs and the four index.html tags.
3. Run `pnpm assets:og` to regenerate PNG and MP4; run determinism test.
4. Update REQ-9 wording; run lint, test, build.
