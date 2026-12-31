## Context
- The worker has no ffmpeg, no browser, and no image tools (no rsvg, ImageMagick or Pillow).
- The site is a Vite React app. There is no `public/` directory yet, and `src/assets` holds `logo.svg` and `panels/` SVG scene art.
- `src/content/panels.ts` mentions Sydney/harbour, so there is existing on-brand scene art to reuse.
- APP.md gives the site URL as new-years-eve.instantiate.app.
- Issue #9 asks for OG and Twitter tags, a PNG, and an MP4 of 9 seconds or less.

## Round 1 · 2026-12-31
Q1.1 [blocking] How should the PNG and MP4 be produced, given the worker has no ffmpeg or browser?
  Proposed default: Install npm-packaged tools via pnpm as dev dependencies (`@resvg/resvg-js` for SVG to PNG, `ffmpeg-static` or `@ffmpeg-installer/ffmpeg` for encoding). Generate the assets by script from the site's SVG scene art plus code-drawn fireworks frames, and commit the outputs. If the tools can't be installed, I will ship the tags, a PNG, and a placeholder or no MP4, and flag "Needs human" to render the video.

Q1.2 [blocking] What is the final public site URL for the absolute tags?
  Proposed default: https://new-years-eve.instantiate.app (from APP.md).

Q1.3 [blocking] What is the exact message on the video?
  Proposed default: "Happy New Year, and may all your resolutions come through" (as in the issue, capitalised, no trailing full stop), shown as an on-screen caption.

Q1.4 [nice-to-know] Should the MP4 have audio?
  Proposed default: No audio. Silent video autoplays in social previews and keeps the file small.

Q1.5 [nice-to-know] What size and format limits should the MP4 meet?
  Proposed default: 8 seconds, 1280x720, H.264 (yuv420p, faststart), 2 MB or less, 30 fps.

Q1.6 [nice-to-know] What should the PNG show?
  Proposed default: 1200x630, the harbour night scene with fireworks, the site's title text, and the existing brand palette and logo.

Q1.7 [nice-to-know] What are the og:title and og:description?
  Proposed default: Title "Happy New Year from Sydney Harbour". Description "Countdown to midnight and may all your resolutions come through."

## Answers
Q1.1: Install npm-packaged tools via pnpm as dev dependencies (`@resvg/resvg-js` for SVG to PNG, `ffmpeg-static` or `@ffmpeg-installer/ffmpeg` for encoding). Generate the assets by script from the site's SVG scene art plus code-drawn fireworks frames, and commit the outputs. If the tools can't be installed, I will ship the tags, a PNG, and a placeholder or no MP4, and flag "Needs human" to render the video. (proposed default accepted)
Q1.2: https://new-years-eve.instantiate.app (from APP.md). (proposed default accepted)
Q1.3: "Happy New Year, and may all your resolutions come through" (as in the issue, capitalised, no trailing full stop), shown as an on-screen caption. (proposed default accepted)
Q1.4: No audio. Silent video autoplays in social previews and keeps the file small. (proposed default accepted)
Q1.5: 8 seconds, 1280x720, H.264 (yuv420p, faststart), 2 MB or less, 30 fps. (proposed default accepted)
Q1.6: 1200x630, the harbour night scene with fireworks, the site's title text, and the existing brand palette and logo. (proposed default accepted)
Q1.7: Title "Happy New Year from Sydney Harbour". Description "Countdown to midnight and may all your resolutions come through." (proposed default accepted)

READY
