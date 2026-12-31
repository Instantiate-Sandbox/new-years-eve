# Spec: Immersive visual refresh (issue #5, REQ-5)

## Goal
Replace the cheesy single-scene/accordion look with a polished, responsive, artistic static page. The main stage becomes a full-screen horizontal carousel. Each panel has a baked-in, hand-authored layered SVG backdrop and a positive Australian story (a supplied 2026 story or a sourced loved-Australia fact). A rich canvas fireworks overlay runs on every panel during the show windows: subdued at 9pm (3 min), full at midnight (10 min). Rendering bugs are fixed on desktop, laptop and mobile. Test mode moves to a discreet `?test=NYE2026` URL.

## Scope
- Carousel replaces `Accordion` (idle phases) and `Harbour` (show phases) as the main stage in all phases. Countdown/happy/greeting overlays and the existing audio stay on top, unchanged.
- ~16 panels: the 10 user-supplied 2026 stories (Q1.5) plus 6 loved-Australia panels (Uluru, Great Barrier Reef, Sydney Harbour/Opera House, Bondi, Tasmania, koala/wombat bushland), each with a Wikipedia source link.
- One static SVG backdrop per panel in `src/assets/panels/*.svg`, committed and imported as image URLs (rendered via `<img>`, not drawn at runtime). Layered gradients, filters, texture. Each is under ~150 KB.
- Fireworks: a full-viewport canvas overlay over the carousel (pointer-events none). It reuses and upgrades `src/fireworks/*` (more burst kinds, glow, trails, shell launch streaks, sparkle fade, a particle cap and DPR scaling).
- Firework sounds: synthesised via WebAudio (thump/crackle/whistle) and scheduled from the launch script. They play only after the user enables sound (existing SoundButton/AudioProvider), mixed under the existing tracks, and are skipped in reduced-motion/muted state. No sampled audio is added, so there are no licensing concerns.
- Carousel input: left/right arrow buttons, swipe, ArrowLeft/ArrowRight keys, dot indicators. It loops. It auto-advances every 15 s with a crossfade. Any manual input stops auto-advance for the session.
- Test mode via `?test=NYE2026`. It opens the timeline panel directly; the visible test button and code prompt are removed.
- Responsive layout fixes and a WCAG 2.2 AA pass.

## Non-goals
- No raster/AI-generated images (none available). Raster files, if supplied later, drop into `src/assets/panels`.
- No backend, analytics or new runtime dependencies (carousel built in-house).
- No change to timeline boundaries (viewer local time; 9pm family show 3 min; midnight show 10 min), the track playlists or the countdown/greeting content.
- No independent fact-checking of the supplied 2026 stories (user-provided content). Added loved-Australia facts must cite a Wikipedia link.

## Acceptance criteria
1. Given any phase, when the page loads, then the carousel renders as the main stage with the first panel visible, and the countdown/greeting overlays and SoundButton/MiniPlayer still render above it.
2. Given the content file, when tests run, then it has at least 16 panels, containing all 10 supplied stories (by title) and at least 5 loved-Australia panels, each with a non-empty title, body, backdrop asset path and a `https://en.wikipedia.org/` source link (loved-Australia panels; story panels may omit a source and show "Supplied story").
3. Given every panel, when the build runs, then each backdrop is a committed `.svg` file under `src/assets/panels`, resolves on disk, and is rendered via `<img>` (not an inline canvas/SVG drawn in a component).
4. Given the carousel on panel i, when the user clicks Next/Previous, presses ArrowRight/ArrowLeft, or swipes left/right (touch delta over 50 px), then panel i+1/i-1 is shown. At the ends it wraps to the other end.
5. Given the carousel with auto-advance, when 15 s pass with no input (fake timers), then the next panel is shown with a crossfade (class/aria state change). When any manual input occurs, then auto-advance stops and no further automatic change happens.
6. Given `prefers-reduced-motion: reduce`, when the carousel changes panels, then it uses a simple opacity fade with no slide/transform, and the fireworks use a reduced particle count (at most 40% of the normal cap). Auto-advance still works.
7. Given the carousel, when inspected, then it is `role="region"` with `aria-roledescription="carousel"`, each panel has `role="group"`, `aria-label="n of N"`, inactive panels are `aria-hidden`/inert, controls are real buttons with accessible names and visible focus, the auto-advance has a pause/play control (WCAG 2.2.2), and jest-axe reports no violations.
8. Given the time is within the family window (21:00 to 21:03 local), when any panel is shown, then the fireworks canvas is mounted over it with the `subdued` intensity (lower launch density and burst size than `full`). Given the time is within 00:00 to 00:10 on 1 Jan, then the canvas is mounted with `full` intensity. Outside both windows, no fireworks canvas is mounted. The intensity difference is asserted on `buildScript` output (launch count/size for subdued < full).
9. Given the fireworks overlay, when the carousel changes panels, then the canvas persists (is not remounted) and the show offset stays continuous. When a visitor joins mid-show, then the engine fast-forwards to the correct offset (existing behaviour kept).
10. Given the fireworks engine, when many bursts overlap, then the live particle count never exceeds the cap (full mode ≤ 2500, reduced ≤ 40% of that), verified in an engine unit test.
11. Given sound is enabled and a show is active, when a launch's scheduled time passes, then a synthesised firework sound is triggered once per launch (AudioContext mocked); given sound is off or reduced motion is on, no firework sounds trigger.
12. Given the URL `?test=NYE2026`, when the app loads, then the test timeline panel is open with the clock override active. Given no `test` param or a wrong value (`?test=nope`), then no test UI and no clock override exist, and the old visible "Test mode" button and code prompt are gone.
13. Given viewport widths 360, 768, 1280 and 1920 px (jsdom class/CSS assertions plus a CSS-source check), then the carousel panel uses `100dvh`/`100vw` layout with text in a readable overlay card (safe-area insets respected), arrows are at least 44x44 px, and there is no horizontal page scroll (`overflow-x: hidden` on the root).
14. Given text over a backdrop, then the overlay card has a solid or scrim background giving a 4.5:1 contrast ratio (token-level contrast check for the text/scrim colours in a unit test).
15. Given the existing suites (timeline, clock, audio, countdown, greeting), when `pnpm lint`, `pnpm test` and `pnpm build` run, then all pass; tests for removed components (Accordion, Harbour, art, CodePrompt button flow) are replaced, not deleted without equivalents.

## UX notes
- Brand: the app's own look: deep midnight blue/gold, serif display headings, luminous glow. Not the console's Instantiate styling.
- Layout: each panel is full-bleed backdrop + a bottom-left (mobile: bottom sheet) card with an eyebrow ("2026 story" or "Loved about Australia"), title, 2–3 sentence body and a source link. Dots and a pause button sit bottom-centre. Ticker and Plug stay as slim overlays.
- States: loading shows a dark gradient placeholder until the `<img>` loads (eager first panel, lazy neighbours, `decoding=async`). An image error keeps the gradient and the text. If canvas is unavailable, the existing static `show-fallback` is kept. Empty state is not applicable (static content).
- Transitions: crossfade on auto-advance; slide + fade on manual navigation (fade only when reduced motion).
- Idle phases (before noon, day, evening) show the carousel without fireworks.

## Data and API changes
No backend or migrations. New `src/content/panels.ts` (replaces `screens.ts`: `{id, kind: 'story'|'loved', title, body, image, source?}`), `src/components/Carousel.tsx`, `src/fireworks/sound.ts`, `src/testmode/useTestParam.ts`. `timeline.ts` unchanged. `script.ts` gains an `intensity` option. CI/pages workflows are protected paths: do not edit them.

## Security and privacy
Static site. No new network calls, cookies or tracking. External links use `rel="noopener noreferrer"` and open in a new tab. Test mode is a convenience, not a security control (the code is public). It is a client-side clock override only, so no data is exposed. SVGs are authored in-repo (no scripts, no external refs).

## Risks and open assumptions
- Hand-authored SVG "artistic" quality is subjective. Mitigation: layered gradients, filters and grain, reviewed via the PR description. Large SVG filters can hurt mobile performance, so keep the filter count low and test with the particle cap.
- No browser available in the worker: visual quality and real responsive behaviour can't be verified here, so list as "Needs human: visual check on device" at review time.
- Assumption: "fireworks on every scene" means every carousel panel during the show windows (not ambient all day).
- Assumption: 9am in the issue is 9pm (Q1.1); local time (Q1.3).
- Story facts are user-supplied. Where phrasing is uncertain, e.g. story 4 (Socceroos "Round of 32... Egypt"), the text is shown as supplied and is not independently verified.
- Wikipedia URLs for loved-Australia panels must be real article titles, chosen from well-known stable pages (Uluru, Great Barrier Reef, Sydney Opera House, Bondi Beach, Tasmania, Koala).

## Repos touched and order of work
Single repo (Instantiate-Sandbox/new-years-eve). Order: (1) content + panels data; (2) SVG backdrops; (3) Carousel component and swipe/keys/auto-advance; (4) wire into phases and remove Accordion/Harbour; (5) fireworks upgrade (intensity, cap, DPR); (6) firework sound; (7) `?test=` mode; (8) responsive CSS and a11y pass; (9) update tests and repo.yaml notes.
