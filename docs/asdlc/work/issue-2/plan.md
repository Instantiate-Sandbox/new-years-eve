# NYE 2026 Experience Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (strategy: inline) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A static React + Vite + TS site that shows a NYE countdown page, a 9pm family fireworks show, a midnight show, a Happy New Year screen and a permanent 2027 greeting, all driven by the browser's local clock, with a hidden test mode.

**Architecture:** A pure `getPhase(now)` state machine in `src/timeline.ts` drives everything. A `ClockProvider` supplies `now` (real 1s tick or test-mode override). `App` picks a view from the phase. A single canvas fireworks engine is seeded with a time offset so late arrivals join mid-show. Audio is a separate provider and is optional.

**Tech Stack:** React 18, Vite, TypeScript, Vitest + Testing Library (jsdom), pnpm, GitHub Actions Pages.

**Spec:** `docs/asdlc/work/issue-2/spec.md`

## Global Constraints
- All thresholds use the visitor's browser **local** time, on local calendar date 31 Dec 2026 (year constant `YEAR = 2026`). Tests build `new Date(2026, 11, 31, 21, 0, 0)`, never UTC strings.
- Phases: `before | day | family | evening | countdown | midnight | happy | greeting`. Boundaries: 31 Dec 12:00, 21:00, 21:00+`FAMILY_SHOW_MS` (3 min), 23:59:00, 1 Jan 00:00, 00:00+`MIDNIGHT_SHOW_MS` (10 min), 2 Jan 00:00. Start inclusive, end exclusive.
- Vite `base: '/new-years-eve/'`. Output is static `dist/`. `pages.yml` deploys from `main`.
- Test code `NYE2026`; clock icon bottom-left; slider range 31 Dec 12:00 to 1 Jan 01:00; presets 12:00, 20:59:50, 23:59:00, 23:59:55, 00:00, 00:10, 01:00.
- Exactly 10 accordion screens from `src/content/screens.ts`; one open at a time, first open by default.
- Palette: navy `#0b1030`, indigo `#2a2f7a`, gold `#ffb347`, pink `#ff4f8b`; wordmark at `src/assets/logo.svg`.
- Tracks: licence `CC0` or `CC-BY` only, in `src/content/tracks.ts`, every one listed in `CREDITS.md`. Never invent tracks or licences. Audio under 15 MB total, in `public/audio/`.
- No backend, no third-party scripts, no cookies, external links `rel="noopener noreferrer"`. No real photos or copied Sydney show choreography.
- Countdown exposed to screen readers once per minute only. Respect `prefers-reduced-motion`.

## Review Focus
- Visitor loads at the exact boundary ms or 1 ms either side: expects the right phase, with no flash of the wrong view (Task 2).
- Late arrival mid-show (e.g. 00:07:30): the show joins at offset 7:30 and doesn't restart (Task 6, 7).
- Test-mode slider moves backwards across a show boundary: the show and audio reset correctly, and exiting test mode returns to the real clock (Task 10).
- Autoplay blocked or audio file 404: the show continues silently with a small message (Task 8).
- Canvas unavailable (jsdom, old browser): CSS fallback, no crash (Task 6).
- Tab backgrounded for minutes then refocused: phase and countdown recompute from the clock, not accumulated ticks (Task 2).
- Device clock is already past 2 Jan 2027, or years later: greeting page, no ticker (Task 2, 7).

---

### Task 1: Scaffold, tooling, deploy workflow

**Files:**
- Create: `package.json`, `vite.config.ts` (base `/new-years-eve/`, vitest jsdom config), `tsconfig.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/styles.css` (CSS vars for the palette), `src/assets/logo.svg`, `src/test/setup.ts`, `.asdlc/repo.yaml` (install/lint/test/build/verify commands via pnpm), `.github/workflows/pages.yml`, `.gitignore`, `src/App.test.tsx`
- Verify: build output asset URLs start with `/new-years-eve/`.

**Interfaces:**
- Produces: scripts `pnpm test` (vitest run), `pnpm build`, `pnpm lint` (tsc --noEmit); `App(): JSX.Element`.

- [ ] Step 1: Test `App.test.tsx::renders without crashing` asserts the text "Instantiate" is in the document.
- [ ] Step 2: Run `pnpm test`; expect FAIL (no project).
- [ ] Step 3: Scaffold the files above. `pages.yml` uses `actions/configure-pages`, `upload-pages-artifact` and `deploy-pages` on push to `main`, with `pnpm build`.
- [ ] Step 4: Run `pnpm test && pnpm lint && pnpm build`; expect all green and `grep -q '/new-years-eve/' dist/index.html`.
- [ ] Step 5: Commit `chore: scaffold vite react ts, vitest, pages workflow`.

### Task 2: Timeline state machine

**Files:** Create `src/timeline.ts`, `src/timeline.test.ts`

**Interfaces:**
- Produces: `type Phase`; constants `YEAR`, `FAMILY_SHOW_MS=180000`, `MIDNIGHT_SHOW_MS=600000`; `getPhase(now: Date): Phase`; `getBoundaries(): Record<string, Date>`; `msToMidnight(now: Date): number` (target 1 Jan 2027 00:00 local, clamped at 0); `showOffsetMs(now: Date, phase: 'family' | 'midnight'): number`; `countdownSeconds(now: Date): number` (60 down to 1 in `countdown`).

- [ ] Step 1: Write the failing tests. Table-driven: every boundary at -1 ms, exact and +1 ms gives the phase from the Global Constraints. Also: 2030 date gives `greeting`; Date before 31 Dec 12:00 gives `before`; `countdownSeconds` at 23:59:00.000 is 60, at 23:59:59.999 is 1; `showOffsetMs` at 00:07:30 is 450000; `msToMidnight` at 23:59:59.500 is 500.
- [ ] Step 2: Run `pnpm test src/timeline.test.ts`; expect FAIL.
- [ ] Step 3: Implement with local `new Date(YEAR, 11, 31, …)` boundaries. The functions are pure.
- [ ] Step 4: Run the tests; expect PASS.
- [ ] Step 5: Commit `feat: timeline phase state machine`.

### Task 3: Clock provider with override

**Files:** Create `src/clock/ClockProvider.tsx`, `src/clock/ClockProvider.test.tsx`

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: `ClockProvider({children})`; `useNow(): Date`; `useClockControl(): { override: Date | null; setOverride(d: Date | null): void }`. Real mode ticks with `setInterval` at 250 ms and re-reads `Date.now()` each tick, and also updates on `visibilitychange`. When `override` is set, `now` is the override and the ticks are ignored.

- [ ] Step 1: Tests with fake timers: `now` advances after 1 s; setting an override pins `now` and advancing timers doesn't change it; clearing it returns to the real time; a `visibilitychange` event refreshes `now` after the system time jumps.
- [ ] Step 2: Run; expect FAIL. Step 3: Implement. Step 4: Run; expect PASS.
- [ ] Step 5: Commit `feat: clock provider with test override`.

### Task 4: Content, ticker, accordion, plug

**Files:** Create `src/content/screens.ts` (10 entries `{id,title,body,art}`), `src/components/Ticker.tsx`, `Accordion.tsx`, `Plug.tsx`, `src/components/art/index.tsx` (10 SVG components with gradient base, Australian motifs and `role="img"` with `aria-label`), matching `*.test.tsx`; modify `src/App.tsx` for the `before|day|evening` view.

**Interfaces:**
- Consumes: `useNow`, `msToMidnight`.
- Produces: `Ticker()` shows `HH:MM:SS` in a visible element with `aria-hidden`, plus a visually-hidden `aria-live="polite"` text that updates once per minute; `Accordion()`; `Plug()` has the wordmark, a line of copy, and a link to `https://instantiate.com.au` with `rel="noopener noreferrer"`; `formatHMS(ms: number): string`.

- [ ] Step 1: Tests: `formatHMS(5*3600000+12*60000+44000)==='05:12:44'`; the ticker text changes after a 1 s tick; the live region text doesn't change after 1 s but does after 60 s; the accordion has 10 `button`s with `aria-controls`; the first has `aria-expanded=true`; click and Enter/Space open another and close the rest; every art element has an accessible name; the plug link has the right `rel`.
- [ ] Step 2: Run; expect FAIL. Step 3: Implement. Write the 10 copy entries as general, safe Australian themes (Southern Cross, wattle, reef, outback, eucalypt, sunrise, etc.) with no unverified 2026 claims. On narrow screens art goes on top via CSS. Step 4: Run; expect PASS.
- [ ] Step 5: Commit `feat: ticker, accordion, plug and art screens`.

### Task 5: Fireworks engine (pure core)

**Files:** Create `src/fireworks/engine.ts`, `src/fireworks/script.ts`, `src/fireworks/engine.test.ts`

**Interfaces:**
- Produces: `type Launch = {t: number; x: number; y: number; color: string; kind: 'peony'|'willow'|'ring'}`; `buildScript(show: 'family'|'midnight', lengthMs: number, seed?: number): Launch[]` (deterministic, sorted by `t`; family is sparse and low, midnight dense with a finale); `createEngine()` returning `{ stepTo(tMs: number): void; particles(): Particle[] }` and `stepTo` is deterministic for a given script so it can fast-forward to an offset; `draw(ctx: CanvasRenderingContext2D, particles, reduced: boolean)` in `src/fireworks/draw.ts`.

- [ ] Step 1: Tests: same seed gives the same script; sorted; all `t` lie in `[0,length)`; midnight has more launches than family; `stepTo(450000)` produces the same particle state as stepping in 16 ms increments up to 450000 (to a tolerance for floats, use fixed step simulation); no particles remain after `length + 5s`.
- [ ] Step 2: Run; expect FAIL. Step 3: Implement with a fixed 16 ms simulation step (the offset catch-up loops without drawing). Step 4: Run; expect PASS.
- [ ] Step 5: Commit `feat: deterministic fireworks engine`.

### Task 6: Show view and harbour scene

**Files:** Create `src/views/ShowView.tsx`, `src/scene/Harbour.tsx` (SVG or canvas layer: bridge arc, original opera-like sail shapes, water reflection, anchor points for launches), `src/views/ShowView.test.tsx`

**Interfaces:**
- Consumes: `useNow`, `showOffsetMs`, `buildScript`, `createEngine`, `draw`, `FAMILY_SHOW_MS`, `MIDNIGHT_SHOW_MS`.
- Produces: `ShowView({show}: {show: 'family'|'midnight'})` is a full-screen element with a `<canvas>`; it uses `requestAnimationFrame`, on mount calls `stepTo(showOffsetMs(now, show))`, and afterwards follows the clock (offset recomputed from `now` each frame, so it never drifts). If `canvas.getContext('2d')` is null it renders a `data-testid="show-fallback"` CSS gradient. With reduced motion it uses static glow and a slow fade (`reduced=true`).

- [ ] Step 1: Tests (stub `HTMLCanvasElement.prototype.getContext` and rAF): renders a canvas with a label for the show; mid-show mount at offset 450000 calls `stepTo(450000)` first (spy on the engine); null context renders the fallback and doesn't throw; `matchMedia('(prefers-reduced-motion: reduce)')` true passes `reduced=true` to `draw`.
- [ ] Step 2: Run; expect FAIL. Step 3: Implement. Step 4: Run; expect PASS.
- [ ] Step 5: Commit `feat: show view and harbour scene`.

### Task 7: Phase views and App routing

**Files:** Create `src/views/CountdownView.tsx`, `HappyView.tsx`, `GreetingView.tsx`, tests; modify `src/App.tsx` and `src/App.test.tsx`.

**Interfaces:**
- Consumes: `getPhase`, `countdownSeconds`, `ShowView`, `Plug`, `Ticker`, `Accordion`, `useNow`.
- Produces: `CountdownView()` shows the large number from `countdownSeconds(now)` and is not driven by its own timer; `HappyView()` shows "Happy New Year from Instantiate" and the plug; `GreetingView()` shows only "Have a wonderful and safe 2027!", the logo and a promo link to instantiate.com.au (with no ticker or accordion). `App` mapping: `before|day|evening` gives the page (Ticker, Accordion, Plug); `family` gives `ShowView family`; `countdown` gives `CountdownView`; `midnight` gives `ShowView midnight`; `happy` gives `HappyView`; `greeting` gives `GreetingView`.

- [ ] Step 1: Tests: render `App` inside `ClockProvider` with an override for each of 8 phases and assert the view marker (e.g. `data-view`) for each. Check the countdown shows `60` at 23:59:00 and `1` at 23:59:59.9. At 2030, greeting only (no `Ticker`, no accordion buttons). The family view returns to the accordion at 21:03:00.
- [ ] Step 2: Run; expect FAIL. Step 3: Implement. Step 4: Run; expect PASS.
- [ ] Step 5: Commit `feat: phase views and app routing`.

### Task 8: Audio, tracks, player, CREDITS

**Files:** Create `src/content/tracks.ts`, `src/audio/AudioProvider.tsx`, `src/components/SoundButton.tsx`, `MiniPlayer.tsx`, `src/audio/schedule.ts`, `CREDITS.md`, `public/audio/` (tracks only if downloadable), `src/audio/*.test.tsx`, `src/content/tracks.test.ts`; footer credits in `Plug`/footer.

**Interfaces:**
- Produces: `type Track = {id,title,artist,src,licence:'CC0'|'CC-BY',attribution,sourceUrl,playlist:'family'|'midnight'|'indigenous'}`; `tracks: Track[]`; `pickTrack(show, offsetMs, showLength): Track | null` (the `indigenous` track is returned only when offset is in the middle third of the midnight show); `useAudio(): {enabled; enable(); muted; toggleMute(); next(); current: Track|null; error: string|null}`. A `SoundButton` ("Tap to start sound") shows during shows until `enable()`, and is then replaced by `MiniPlayer` (bottom-right: title, artist, licence, mute, next). `audio.play()` rejection or `error` event sets `error` and shows a small message, and the show continues.

- [ ] Step 1: Tests: `pickTrack` gives family tracks for `family` and never the indigenous one; for midnight, the indigenous track only for offsets in `[200000,400000)` of 600000; every track has licence in the allowed set and non-empty attribution; **every track's title, artist and sourceUrl appears in `CREDITS.md`** (read the file with `fs`); without enabling sound `HTMLMediaElement.prototype.play` is never called and the button is visible; clicking it calls play and swaps in the player showing title/artist/licence; a rejected play shows the message and keeps the show.
- [ ] Step 2: Run; expect FAIL. Step 3: Implement. Then try fetching CC0/CC-BY tracks (e.g. FMA, Pixabay, Incompetech) via the proxy. If they can't be fetched, ship `tracks: []`, test with fixture tracks, write "Needs human: add tracks" in `progress.md`, and keep `CREDITS.md` with an empty list and instructions. Don't invent entries. Step 4: Run; expect PASS.
- [ ] Step 5: Commit `feat: audio provider, mini player, credits`.

### Task 9: Reduced motion and accessibility pass

**Files:** Modify `src/styles.css`, `Accordion.tsx`; create `src/a11y.test.tsx`.

- [ ] Step 1: Tests: with `prefers-reduced-motion: reduce`, `<html>` or the root gets `data-reduced-motion="true"` (via a `useReducedMotion` hook in `src/hooks/useReducedMotion.ts`) and the accordion applies no transition class; scan the rendered `App` in each phase for `img` without alt, SVG art without a name, and buttons without an accessible name; the countdown big number element has `aria-live="off"`.
- [ ] Step 2: Run; expect FAIL. Step 3: Implement, plus a CSS `@media (prefers-reduced-motion)` block that disables the art animation. Step 4: Run; expect PASS.
- [ ] Step 5: Commit `feat: reduced motion and a11y`.

### Task 10: Hidden test mode

**Files:** Create `src/testmode/TestModeButton.tsx`, `CodePrompt.tsx`, `TestPanel.tsx`, `src/testmode/testmode.test.tsx`; modify `App.tsx` to mount them in every view.

**Interfaces:**
- Consumes: `useClockControl`, `getBoundaries`.
- Produces: a clock icon button (bottom-left, `aria-label="Test mode"`) opens the prompt; a wrong code shows an error and leaves the override null; `NYE2026` opens `TestPanel`, which has a range input (min = 31 Dec 12:00, max = 1 Jan 01:00 in epoch ms, step 1000), preset buttons by label, a visible "TEST MODE" badge, and an "Exit test mode" button that calls `setOverride(null)` and closes the panel. State is in memory only.

- [ ] Step 1: Tests: wrong code gives an error and no badge; correct code gives the panel with the badge; clicking the "23:59:55" preset gives a countdown view showing 5; moving the slider to 1 Jan 00:10 gives `midnight` view; moving it back to 12:00 gives the accordion page; Exit clears the badge and override.
- [ ] Step 2: Run; expect FAIL. Step 3: Implement. Key the `ShowView` by show type so a backwards jump remounts it. Step 4: Run; expect PASS.
- [ ] Step 5: Commit `feat: hidden test mode`.

### Task 11: Final verification and deploy readiness

**Files:** Modify `README.md` (how to run, the test code, how to add tracks and logo, enabling Pages), `progress.md`; create `src/build.test.ts` is not needed (use the command).

- [ ] Step 1: Run `pnpm lint && pnpm test && pnpm build`; expect all green. Check `dist/index.html` has `/new-years-eve/` asset paths, and check `du -sh dist` is under 15 MB plus the bundle.
- [ ] Step 2: Check `.github/workflows/pages.yml` is valid YAML (`python -c 'import yaml;yaml.safe_load(open(...))'` via uv) and triggers on push to `main`.
- [ ] Step 3: Write `verify.md` mapping acceptance criteria 1–21 to tests or manual notes. State which can't be verified here (real audio, real canvas visuals, real Pages deploy) and list them under Needs human.
- [ ] Step 4: Commit `docs: readme and verification`.

## Self-review notes
- Spec coverage: AC1→T2; AC2,3,4,5→T4; AC6,7,9,12→T5–T8; AC8,10,11→T7; AC13,14,15→T8; AC16–18→T10; AC19,21→T9 (and T4); AC20→T1,T11.
- Types: `showOffsetMs`, `countdownSeconds`, `msToMidnight` and `getBoundaries` names are the same across tasks.
- Visual quality of art, fireworks and harbour can't be checked without a browser. Flag this in `progress.md`.
