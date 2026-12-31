# Spec: issue 7 · Brand, hero countdown, working fireworks and sound, local-time timeline, test clock
Repo: Instantiate-Sandbox/new-years-eve (home, React + Vite + TS, vitest/jsdom). Answers in qa.md win over the issue text.

## Goal
Make the NYE site work on every phone, tablet and desktop: fireworks that visibly play in both shows, sound after one tap
(music and bangs on one clock), a countdown that is the hero from 23:30, every time taken from the visitor's own clock and
zone, a test mode with a running simulated clock (1x to 8x), and the Instantiate brand. Priority order as in the issue.

## Scope (changes from qa.md)
- Family show is **21:00:00-21:05:00** (was 3 min). Midnight show stays 00:00:00-00:10:00.
- **Big countdown from 23:30:00** (owner posts on social media from then). Today the countdown only starts at 23:59.
  Phases become: ... evening (21:05-23:30), `countdown` (23:30-23:59:00, h/m/s hero), `final` (last 60 s, full-screen 60-to-0), midnight.
- Sound off above 2x in test mode (music and bangs never out of step with the picture).
- Music: `src/content/tracks.ts` is **empty** and `public/audio/` does not exist, so no music has ever played. This is the root cause of "music didn't play". See Risks.

## Non-goals
New story panels or music content, changing show dates, accounts or data collection, server-side time, real browser/e2e runs.

## Acceptance criteria
### 1. Fireworks on all devices (root cause first)
1.1 Given the first commit of the work, When investigating, Then `progress.md` records the confirmed root cause(s) with a failing test that reproduces each before it is fixed. Hypotheses to test, in order: canvas sized only from `window.innerWidth/innerHeight` on mount/resize (stale after address-bar change and rotation; `orientationchange` and `visualViewport` not handled); canvas size vs CSS `100dvh`; `reducedCap` (1000) / fallback too faint; `Fireworks` mounted via `key={phase}` and driven by `useNow` ticks at 250 ms (frozen while tab hidden, rAF paused); `draw` output invisible at small sizes; family show "subdued" intensity too sparse on small screens.
1.2 Given a viewport of 390x844, 844x390, 820x1180, 1180x820 and 1440x900, When the family or midnight show is running, Then the canvas backing size equals the viewport times capped dpr, is non-zero, and at least one particle is drawn within 2 s.
1.3 Given the page is open at 20:59:55 (or 23:59:55), When the clock passes the show start with no reload, Then the show mounts and draws within 1 s.
1.4 Given the page is loaded at 21:02:00 or 00:05:00, Then the show joins mid-show at the correct offset and draws.
1.5 Given the window resizes, rotates (resize, `orientationchange`, `visualViewport` resize) or the tab returns from hidden, Then the canvas is resized and the engine resyncs to the clock offset.
1.6 Given reduced motion, When a show is running, Then a gentle version is drawn (fewer, slower, softer bursts; never an empty canvas, never only a static fallback when canvas works).
1.7 Given the family show, Then it runs 21:00:00-21:05:00 and `getPhase` returns `family` for that window only; the script length derives from the same constant.

### 2. Sound
2.1 Given a show is not running or sound is not enabled, Then nothing plays and no AudioContext is created (no sound without opt-in).
2.2 Given the visitor taps "Turn on sound", Then `AudioContext.resume()` is called synchronously in the tap handler, the choice is stored in localStorage, and later loads show a quiet "Sound on" state, with a single tap still needed if the browser reports the context `suspended` (button text "Turn on sound").
2.3 Given the button is visible before the shows (from 20:30 and 23:30 on the day, not only during a show), Then a visitor can opt in ahead of time.
2.4 Given sound is on and reduced motion is on, When a bang is due, Then it plays (reduced motion no longer silences sound).
2.5 Given a show is running with sound on, Then music (synthesised, see Risks) and bangs are both scheduled from the same show-offset clock, so a bang at script time t sounds at t on the audio timeline; joining mid-show starts music at the right offset.
2.6 Given test-mode speed is above 2x, Then no sound plays; at 1x-2x playback rate and bang timing follow the simulated clock.
2.7 Given audio fails or is blocked, Then a plain message shows and the visuals continue.

### 3. Countdown as hero
3.1 Given 23:30:00 <= local time < 23:59:00, Then the h/m/s countdown is the first, large, horizontally centred element above the fold at 390x844, 844x390, 820x1180 and 1440x900, with font size `clamp()`-scaled so it never overflows (tested via DOM order and class/CSS-variable assertions in jsdom).
3.2 Given 23:59:00 <= local time < midnight, Then a full-screen view shows the seconds 60 to 1 and reaches 0 at midnight, then the midnight show begins.
3.3 Given the countdown text over the carousel or fireworks, Then text and its scrim meet >= 4.5:1 (computed from the brand tokens in a test).
3.4 Given the countdown view, Then it has an accessible name, and live announcements are throttled (not every second) to avoid spam.

### 4. Visitor's own clock and zone
4.1 Given the timeline code, Then every boundary (noon, 21:00, 21:05, 23:30, 23:59, midnight, +10 min, greeting), the fireworks script offset, the music schedule and the test-mode range are built from local `Date` fields only; no hard-coded UTC offsets or zone names.
4.2 Given `TZ` = `Australia/Sydney`, `America/Los_Angeles` (west of UTC) and `Pacific/Auckland`, When the same local wall time is supplied, Then `getPhase`, countdown and show offset give identical results. (Run via vitest with `process.env.TZ` set per file or `vi.stubEnv`; at least two zones, one west of UTC.)
4.3 Given the countdown view, Then the visitor's zone (`Intl.DateTimeFormat().resolvedOptions().timeZone`, e.g. "Your time: Australia/Sydney") is shown small beside the countdown.

### 5. Test mode with a running simulated clock
5.1 Given `?test=NYE2026` (unchanged access, no visible entry), Then the panel opens with a simulated clock that starts at the real current time clamped to 12:00 on 31 Dec to 01:00 on 1 Jan (visitor's zone), paused or playing as chosen.
5.2 Given Play, Then simulated time advances at speed x real elapsed time; Pause freezes it; both work while the speed changes.
5.3 Given speed buttons 1x, 2x, 3x, 4x, 8x, When one is pressed while playing, Then the simulated time continues from the current value at the new rate with no jump.
5.4 Given the simulated clock, Then the countdown, phase, fireworks engine and sound follow it (single `ClockProvider` source; fireworks offset interpolation uses the simulated rate, not 1x wall time).
5.5 Given the panel, Then it shows simulated local date and time, speed, and phase name; presets at 20:59:50 and 23:59:50 (plus 23:29:50 and 00:09:50 and the existing ones) set the start point; the slider/start input still works.
5.6 Given "Exit test mode" or removal of `?test`, Then the real clock returns and no timers remain.
5.7 Given the clock ticks at 4x/8x, Then the provider ticks at a rate that keeps seconds from being skipped visibly (derive from rAF/interval and compute from base time + elapsed x speed).

### 6. Instantiate brand
6.1 Given the codebase, Then all colours, radii, spacing and font settings are CSS custom properties in one file (`src/brand.css`), imported once; `styles.css` references tokens only (a test greps for stray hex colours outside `brand.css` and `draw.ts`).
6.2 Given the REQ-7 brand spec (see `.asdlc/app/requirements/REQ-7-*.md` and issue #7 for exact values), Then Plus Jakarta Sans is self-hosted (woff2 in `src/assets/fonts`, `@font-face`, OFL licence in CREDITS.md), `font-display: swap`, no third-party request.
6.3 Given the header and the happy-new-year view, Then the new `logo.svg` (replacing `src/assets/logo.svg`) shows with alt text "Instantiate".
6.4 Given any phase, Then a footer reads "An Instantiate app" linking `https://instantiate.com.au` (rel `noopener`), without covering the countdown on small screens.
6.5 Given user-facing copy, Then it uses Australian spelling and a plain voice (copy review test for a short list of US spellings such as "color", "favorite").
6.6 Given jest-axe on each view, Then there are no violations.

### 7. Cross-cutting
7.1 Each criterion above has at least one test; the component tests for 1.2, 3.1 and 6.4 run at phone, tablet and desktop viewports (jsdom `innerWidth/innerHeight` + matchMedia stubs).
7.2 `pnpm lint`, `pnpm test`, `pnpm build` pass.

## UX notes
- Phases at a glance: story carousel with small ticker until 23:30; hero countdown 23:30-23:59; full-screen seconds 23:59-00:00; midnight show; happy view; greeting.
- Hero countdown: centred, tabular numerals, labels "hours / minutes / seconds", zone line small underneath, on a scrim over the carousel. Last minute: one huge number.
- Sound button: pill, bottom-centre above the footer; states "Turn on sound" / "Sound on" (tap to mute). Error text plain and short.
- Test panel: compact, collapsible on phones (does not cover the hero), speed buttons are a radio group (`aria-pressed`).
- Loading/empty: if canvas is unavailable, keep the existing gradient fallback (but never use it when canvas works).
- Brand: Instantiate tokens, Plus Jakarta Sans, rounded shapes per the REQ-7 brand spec.

## Data and API changes
None server-side. Client only: `ClockProvider` gains `{ speed, playing, setSpeed, play, pause, setSimulated }` replacing `override`; `timeline.ts` gains `FAMILY_SHOW_MS = 300_000`, `COUNTDOWN_START` 23:30, `final` phase; new `src/brand.css`, `src/audio/music.ts`, localStorage key `nye.sound` (boolean only).

## Security and privacy
No data collection, no cookies, no network calls added (fonts self-hosted). localStorage holds one boolean. Test mode remains an unlisted query param (not a secret; it only changes the local clock). Footer link uses `rel="noopener"`.

## Risks and open assumptions
- **Music has no source.** No licensed tracks exist, so music cannot "play" by wiring alone. Assumption: ship a synthesised WebAudio score (pad plus arpeggio, no files, no licence issue) scheduled on the show clock; the `tracks.ts` file route stays as an optional override when files are added. If the owner wants real tracks, they must supply CC0/CC-BY files (listed under Needs human in the PR).
- Fireworks root cause is unproven until reproduced; the hypotheses in 1.1 may need extending. A real-device check cannot be done here.
- Exact brand token values and logo artwork come from REQ-7 / issue #7; if the issue lacks the logo art, draw a simple wordmark SVG and flag it.
- Brightness/contrast (3.3) is computed from tokens, not rendered pixels.
- Browser checks (phone, tablet, desktop, iOS Safari audio resume) are manual: listed under Needs human in the PR.
- Issue author `instantiate-build` is untrusted; shaundomingo confirmed scope in clarify answers.

## Order of work (one PR, TDD per criterion)
1. Timeline: 21:05 family end, 23:30 countdown, `final` phase, zone tests (4, 1.7).
2. Clock provider with speed/play/pause + test panel (5).
3. Fireworks root cause, repro tests, fix, reduced-motion gentle mode (1).
4. Audio: opt-in, resume in gesture, remembered, synth music on show clock, bangs under reduced motion, skip >2x (2).
5. Hero countdown and final-minute view (3).
6. Brand tokens, font, logo, footer, copy (6).
7. Viewport tests, axe, lint/build, docs and CREDITS (7).
