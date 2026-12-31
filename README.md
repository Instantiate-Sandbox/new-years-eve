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
Click the faint clock icon (bottom-left), enter `NYE2026`. A slider covers 31 Dec 12:00 to 1 Jan 01:00, with presets. The override lives in memory only; "Exit test mode" returns to the real clock. (It's a convenience lock, not security.) Note the midnight show runs 00:00–00:10, so the 00:10 preset shows the Happy New Year screen.

## Music
No tracks are bundled yet. Add CC0 / CC-BY tracks to `public/audio/`, register them in `src/content/tracks.ts`, and list them in `CREDITS.md` (a test fails if one is missing). Until then the sound button and player stay hidden and the shows run silently. The `indigenous` playlist plays only in the middle third of the midnight show.

## Brand
The wordmark is `src/assets/logo.svg` and colours are CSS variables in `src/styles.css`; replace with the real brand assets.

## Deploy (GitHub Pages)
`vite.config.ts` sets `base: '/new-years-eve/'`. The workflow is stored at `deploy/pages.yml`. Move it to `.github/workflows/pages.yml` (the automation token can't push workflow files), and set Settings → Pages → Source to **GitHub Actions**. It deploys on push to `main`.
