# Verification: issue 2

Commands run on this branch: `pnpm lint` (clean), `pnpm test` (9 files, 67 tests passed), `pnpm build` (ok, `dist/` 176K, asset URLs under `/new-years-eve/`). `deploy/pages.yml` parses and triggers on push to `main`.

| AC | Evidence |
|---|---|
| 1 | `src/timeline.test.ts` all boundaries ±1 ms, 2030, before |
| 2 | `components.test.tsx` Ticker, `App.test.tsx` routing |
| 3, 4 | `components.test.tsx` Accordion (10 buttons, aria-controls, one open, Enter/Space) |
| 5 | `components.test.tsx` Plug |
| 6, 12 | `App.test.tsx` family view and return at 21:03; `ShowView.test.tsx` joins at offset 450000 |
| 7, 9 | `audio.test.tsx` `pickTrack` (family never indigenous; indigenous in middle third) |
| 8 | `App.test.tsx` countdown 60 → 1, derived from the clock |
| 10, 11 | `App.test.tsx` happy and 2030 greeting (no ticker/accordion) |
| 13, 14 | `audio.test.tsx` (no play before tap, player shows title/artist/licence, rejected play keeps going) |
| 15 | `audio.test.tsx` CREDITS check (currently vacuous: no tracks bundled) |
| 16–18 | `testmode.test.tsx` |
| 19, 21 | `a11y.test.tsx` |
| 20 | build command, base path check |

## Not verifiable here
- Real audio playback, real canvas visuals (fireworks, harbour, art look), real GitHub Pages deploy; no browser or audio device in this worker.
- AC14/15 with real tracks: none could be downloaded (music hosts unreachable).

## Needs human
- Move `deploy/pages.yml` to `.github/workflows/pages.yml`; set Pages source to "GitHub Actions".
- Add CC0/CC-BY tracks (`public/audio/`, `src/content/tracks.ts`, `CREDITS.md`).
- Supply real Instantiate logo/colours (instantiate.com.au blocked here).
- Eyeball the shows and art in a browser; use test mode (`NYE2026`).
