# New Year's Eve 2026 · Instantiate

A static React + Vite + TypeScript site driven by the visitor's **local** browser clock (31 Dec 2026 local date):

| From | Shows |
|---|---|
| before 12:00 / day / evening | countdown ticker + 10-screen accordion + Instantiate plug |
| 21:00 for 3 min | family fireworks over a digital harbour |
| 23:59:00 | 60-second big countdown |
| 00:00 for 10 min | midnight fireworks show |
| then until 2 Jan 00:00 | "Happy New Year from Instantiate" |
| 2 Jan 00:00 onwards | permanent "Have a wonderful and safe 2027!" page |

## Develop
```
pnpm install
pnpm dev        # local server at /new-years-eve/
pnpm lint       # tsc --noEmit
pnpm test       # vitest (jsdom)
pnpm build      # static dist/
```

## Test mode
Open the page with `?test=NYE2026` in the URL (there is no visible button). It starts a simulated clock at the real time, clamped to 31 Dec 12:00 to 1 Jan 01:00 in the visitor's own time zone, and it starts paused. Press Play to run it at 1x, 2x, 3x, 4x or 8x (the speed can change while playing). The slider and presets (including 20:59:50, 23:29:50, 23:59:50 and 00:09:50) set the start point. The panel shows the simulated local date and time, the speed and the phase, and can be collapsed on a phone. The countdown, phases, and fireworks all follow the simulated clock. "Exit test mode" returns to the real clock. (It's a convenience lock, not security.)

## Times and time zones
Every time (noon, 21:00, 21:05, 23:30, 23:59, midnight, the end of the midnight show and the greeting) is built from the visitor's own device clock and time zone. The zone in use is shown near the countdown. Phases: family show 21:00-21:05, big countdown 23:30-23:59, full-screen last minute 23:59-00:00, midnight show 00:00-00:10.

## Fireworks focus and banner
While a fireworks show runs (family 21:00-21:05, midnight 00:00-00:10) the page behind the canvas is dimmed to 85% black (`.fireworks-dim`, a 1s fade, instant with reduced motion). In every other phase, including test mode, a "Happy 2027 from Instantiate" banner shows at the bottom (bottom-right on desktop/tablet, a strip above the plug bar on phones). It is not interactive and ignores pointer events. There is no sound feature.

## Brand
Instantiate brand tokens (colour, radius, spacing, type) are CSS custom properties in `src/brand.css`; `src/styles.css` uses them only. Plus Jakarta Sans is self-hosted from `src/assets/fonts/` (OFL, see `CREDITS.md`). The logo is `src/assets/logo.svg`.

## Deploy (GitHub Pages)
`vite.config.ts` sets `base: '/new-years-eve/'`. The workflow is `.github/workflows/pages.yml`, and Pages is set to **GitHub Actions**. It deploys on push to `main`.

## Share preview assets

`index.html` carries Open Graph and Twitter card tags pointing at `https://instantiate-sandbox.github.io/new-years-eve/og-image.png` (1200x630) and `/og-video.mp4` (8 s, silent). Both files live in `public/` and are committed. Regenerate them with `pnpm assets:og` (deterministic; needs the dev dependencies `@resvg/resvg-js` and `ffmpeg-static`). The tags use the GitHub Pages base (`https://instantiate-sandbox.github.io/new-years-eve/`), matching Vite `base`. If a custom domain is added later, update `SITE_ORIGIN` in `scripts/og-shared.mjs` and `index.html`.
