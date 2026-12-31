# Spec: issue 2 — Instantiate New Year's Eve 2026 experience

## Goal
A static, highly interactive React + Vite + TypeScript single-page site, on the Instantiate brand and hosted on GitHub Pages. It is driven by the visitor's browser clock. From NYE midday it shows a countdown ticker and a 10-screen art accordion. At 21:00 it runs a short family fireworks show over an original digital Sydney Harbour. At 00:00 it runs a countdown and a big fireworks show, then a "Happy New Year from Instantiate" screen. From 00:00 on 2 Jan it becomes a permanent "Have a wonderful and safe 2027!" page with an Instantiate promo. A hidden test mode lets the requester simulate any time between 31 Dec 12:00 and 1 Jan 01:00.

## Scope
- Vite SPA, no backend, deployed by a GitHub Actions workflow to GitHub Pages (`base` configured for the repo path).
- Pure time-to-phase state machine (`getPhase(now)`) that all UI derives from.
- Top ticker strip, 10 full-page accordion screens (generated art left, large text right), Instantiate plug at the bottom.
- 9pm family fireworks takeover (canvas): stylised Sydney Harbour (bridge, opera-house-like sails as abstract original shapes, water reflections), short and low key (~3 min).
- Midnight: big on-screen countdown (last 60s emphasised), ~10 min canvas fireworks with a mid-show Indigenous-flavoured music segment.
- Music: bundled CC0/CC-BY tracks, "tap to start sound" button, bottom-right mini player showing the current track. The show runs silent if sound is not enabled.
- Happy New Year screen, 2027 greeting page, hidden test-mode panel, CREDITS file and footer credits.
- Unit and component tests (Vitest + Testing Library, jsdom).

## Non-goals
- No backend, accounts, analytics or server time sync. No real photos or third-party imagery. No copying of the real Sydney show's choreography, logos or footage.
- No claims of specific unverified 2026 events.
- No Playwright/browser tests here.

## Decisions taken from clarify (qa.md)
- Time zone: the visitor's **browser local time** for every threshold (21:00, 00:00, 2 Jan 00:00), not Sydney time. "Local" means the local calendar date 31 Dec 2026 and onward.
- Brand: dark navy/indigo palette, bright accent, clean sans-serif, and a text wordmark "Instantiate" at `src/assets/logo.svg`. instantiate.com.au is unreachable from this worker (proxy returns 403), so real assets could not be pulled. This goes in Risks.
- Images: original generative SVG/canvas art. Copy: general, safe Australian themes in `src/content/screens.ts`.
- Test code `NYE2026`, clock icon bottom-left.

## Phases (local time, year Y = 2026)
| Phase id | From (inclusive) | To (exclusive) |
|---|---|---|
| `before` | any time before 31 Dec 12:00 | 31 Dec 12:00 |
| `day` | 31 Dec 12:00 | 31 Dec 21:00 |
| `family` | 31 Dec 21:00 | 21:00 + 3 min (show length) |
| `evening` | end of family show | 23:59:00 |
| `countdown` | 23:59:00 (60s big countdown) | 00:00:00 |
| `midnight` | 1 Jan 00:00 | 00:00 + 10 min (show length) |
| `happy` | end of midnight show | 2 Jan 00:00 |
| `greeting` | 2 Jan 00:00 | forever |
Show lengths are constants in `src/timeline.ts`. `before` renders the same as `day` with the ticker counting down, so an early visitor is not left with a blank page.

## Acceptance criteria
1. Given `now` at each boundary in the phase table (and 1 ms either side), when `getPhase(now)` runs, then it returns the phase in the table. The tests cover all 8 phases and every boundary.
2. Given the phase is `day`, `evening` or `before`, when the page renders, then a top strip shows a live `HH:MM:SS` countdown to local midnight that ticks every second.
3. Given the page renders in `day`/`evening`, when I count the screens, then exactly 10 accordion panels exist, each with a generated art element on the left and a large heading and body on the right, and the content comes from `src/content/screens.ts`.
4. Given a panel header, when I click or press Enter or Space on it, then it expands, the others collapse, and `aria-expanded` is correct. Only one panel is open at a time, and the first is open by default.
5. Given the accordion, when I scroll to the bottom, then an Instantiate plug (wordmark, one line of copy, a link) is visible.
6. Given the phase becomes `family`, when the app renders, then a full-screen takeover with a canvas harbour scene replaces the page. Then, when the family show ends, it returns to the accordion page.
7. Given the `family` phase, when the show runs, then the family-friendly playlist is used, not the midnight playlist.
8. Given the phase becomes `countdown`, when it renders, then a full-screen large numeric countdown from 60 to 1 is shown, derived from `now`, and it is not driven by an independent timer.
9. Given the phase becomes `midnight`, when it renders, then a full-screen canvas fireworks show runs for its configured length, and the Indigenous-flavoured track is scheduled in the middle third of the show.
10. Given the `midnight` show ends, when `now` is before 2 Jan 00:00, then "Happy New Year from Instantiate" is displayed in a large format, with the plug.
11. Given `now` is at or after 2 Jan 00:00 local, when the page renders, then it shows only "Have a wonderful and safe 2027!", the Instantiate logo and a promo about building apps with Instantiate with a link. There is no ticker or accordion.
12. Given a load into any phase (reload, late arrival), when the page renders, then it shows the right view for that moment. Mid-show loads join the show at the correct offset, so the visitor never needs to have been there at the start.
13. Given a user hasn't enabled sound, when a takeover show starts, then a "Tap to start sound" button is visible and no audio plays, and the show still runs. Given the user taps it, then audio starts, and the button is replaced by the player.
14. Given audio is on, when a track plays, then the bottom-right mini player shows the title, artist and licence of the track, and offers mute/unmute and next. The track list is defined in `src/content/tracks.ts`, and every entry has a licence of `CC0` or `CC-BY` with an attribution string.
15. Given the footer and the `CREDITS.md` file, when a track exists in `tracks.ts`, then both list it with its artist, source URL and licence. A test fails if a track is missing from `CREDITS.md`.
16. Given the clock icon in the bottom-left, when I click it, then a code prompt opens, and an incorrect code shows an error and leaves test mode off.
17. Given I enter `NYE2026`, when I submit, then a test panel opens with a slider covering 31 Dec 12:00 to 1 Jan 01:00 local, and presets (12:00, 20:59:50, 23:59:00, 23:59:55, 00:00, 00:10, 01:00). Moving it drives the whole app's `now`, and a visible "TEST MODE" badge shows.
18. Given test mode is active, when I use "Exit test mode", then the app returns to the real clock.
19. Given `prefers-reduced-motion`, when fireworks or the accordion animate, then the motion is reduced (static or slow fade), and the countdown text still works.
20. Given the `build` command, when it runs, then it produces a static `dist/` which works under the repo's Pages base path (`/new-years-eve/`). The workflow `pages.yml` deploys it from `main`.
21. Given the page is used, when I check it for accessibility, then there are no images without alt text, the accordion uses buttons with `aria-controls`, and the countdown is exposed to screen readers only once per minute (not every second).

## UX notes
- Palette: deep navy `#0b1030`, indigo `#2a2f7a`, accent `#ffb347` (warm gold) and `#ff4f8b` (pink) for fireworks. System sans or a bundled open font (Inter, OFL).
- Ticker: fixed strip, "Countdown to midnight  05:12:44", and a small sound/test icons area. Collapses to a compact one-line layout on mobile.
- Accordion: full-viewport panels, collapsed ones show as a slim numbered bar. On narrow screens, art goes on top and text below.
- Art: 10 SVG components with a gradient base and Australian motifs (Southern Cross, wattle, reef, outback, eucalypt, sunrise, etc.), each with gentle CSS motion.
- Fireworks: one canvas engine (`fireworks.ts`) with particle bursts, and a scripted launch sequence by time offset. The harbour scene adds bridge arcs and opera sail silhouettes (original geometry) with fireworks from fixed anchor points (bridge, barge, buildings).
- Empty/error: if audio fails to load or autoplay is blocked, the show continues silently with a small message. If canvas is unavailable, a CSS fallback is shown.
- Plug: "Build your own app with Instantiate" and a link to instantiate.com.au.

## Data and API changes
None (no backend). Static content files: `src/content/screens.ts`, `src/content/tracks.ts`. Audio files in `public/audio/` with a small total size (aim under 15 MB, MP3).

## Security and privacy
- No personal data, no cookies, no network calls other than loading static assets. No third-party scripts.
- The test code is in the client bundle, so it is a convenience lock and not security. Test mode only changes the in-page clock and never persists.
- Outbound links use `rel="noopener noreferrer"`.

## Risks and open assumptions
- **Brand assets**: instantiate.com.au is blocked from this worker, so I could not pull the logo or colours. I'm using a placeholder wordmark and palette, swappable at `src/assets/logo.svg` and CSS variables.
- **Music**: this worker's proxy may block downloading from FMA, Incompetech or Pixabay, so the tracks may need adding by a person. If I can't fetch real tracks, the app will ship with the full player and tracklist code, and the tests will use fixture entries. I'll list this under Needs human. I won't invent tracks or licences.
- **Local time**: a visitor in another time zone sees the show at their own 21:00 and 00:00. This is the stated decision. Hour-of-day tests use fixed local-time `Date` objects, not UTC strings.
- **Clock accuracy**: the browser clock may be wrong, and there is no server time.
- **Autoplay**: browsers block it, so the show may run silent until the visitor taps.
- **Scale**: the show lengths (3 min and 10 min) are my assumptions and are constants.
- **Pages**: the repo's Pages setting needs to be set to "GitHub Actions". A person may need to enable it.

## Repos touched and order of work
Only `Instantiate-Sandbox/new-years-eve`.
1. Scaffold Vite + React + TS, Vitest, `.asdlc/repo.yaml`, and the Pages workflow.
2. `timeline.ts` (phase logic) with tests, then the clock context with test-mode override.
3. Ticker, accordion, 10 art screens and content, plug.
4. Fireworks engine, harbour scene, the family and midnight show views, countdown and the happy/greeting screens.
5. Audio: tracks data, player, sound button, CREDITS.
6. Test-mode panel, accessibility and reduced-motion pass, deploy check.
