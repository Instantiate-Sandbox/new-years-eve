# Issue 7 Implementation Plan (brand, hero countdown, fireworks + sound, local clock, test clock)

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (strategy inline). Steps use `- [ ]`. TDD: failing test first, run, implement, run, commit (`wip:` checkpoint + push after each task).

**Goal:** Fireworks visibly play on every device, sound works after one tap with music and bangs on one clock, countdown is the hero from 23:30, all times local, test mode has a running 1x-8x clock, Instantiate brand applied.

**Architecture:** Client only. `timeline.ts` stays the single source of boundaries (local `Date` fields). `ClockProvider` becomes the single time source (real or simulated: base + elapsed x speed). Fireworks engine and audio schedule both derive from the show offset of that clock. Brand lives in `src/brand.css` tokens.

**Tech Stack:** React + Vite + TS, vitest + jsdom, Testing Library, jest-axe. Commands: `pnpm lint`, `pnpm test`, `pnpm build`.

**Spec:** `docs/asdlc/work/issue-7/spec.md` (answers in `qa.md` win). Brand values: `.asdlc/app/requirements/REQ-7-*.md` and issue #7.

## Global Constraints
- Family show 21:00:00-21:05:00 (`FAMILY_SHOW_MS = 300_000`); midnight show 00:00:00-00:10:00.
- Countdown hero 23:30:00-23:59:00; `final` phase last 60 s (60 to 1, 0 at midnight).
- Every time from local `Date` fields; no UTC offsets or zone names in code.
- No sound without opt-in; no AudioContext before opt-in; localStorage key `nye.sound` (boolean only).
- Sound off above 2x test speed. Reduced motion never silences sound or empties the canvas.
- No network calls added; font self-hosted; footer link `https://instantiate.com.au` with `rel="noopener"`.
- Australian spelling, plain voice. No hex colours outside `src/brand.css` and `src/fireworks/draw.ts`.
- No new dependencies unless a font file must be vendored (woff2 asset, OFL in CREDITS.md).

## Review Focus
- Tab hidden then shown mid-show: engine resyncs, no burst flood (test in Task 3).
- Test clock set exactly on a boundary (21:05:00.000, 23:30:00.000, 00:00:00.000): phase and offset agree (Task 1).
- Speed change while paused, and play at 8x across midnight: no jump or skipped phase (Task 2).
- Joining at 23:59:30 with sound on: music offset correct, no double start (Task 4).
- `AudioContext` missing (older browser) or `resume()` rejects: plain message, visuals continue (Task 4).
- Very small viewport (320x480) and dpr 3: canvas size capped, non-zero (Task 3).

## File structure
- Modify `src/timeline.ts`: constants, `final` phase, `COUNTDOWN_START`.
- Modify `src/clock/ClockProvider.tsx`: `{ now, speed, playing, setSpeed, play, pause, setSimulated, simulated }`; `rate` for consumers.
- Modify `src/testmode/*`: panel with Play/Pause, speed radio group, presets, phase name.
- Modify `src/fireworks/{Fireworks.tsx,engine.ts,script.ts,draw.ts}`: sizing, resync, gentle reduced mode.
- Create `src/audio/music.ts` (synth score), modify `src/audio/AudioProvider.tsx`, `src/components/SoundButton.tsx`, `src/content/tracks.ts` (optional override).
- Modify `src/views/CountdownView.tsx`, create `src/views/FinalView.tsx`.
- Create `src/brand.css`, `src/components/Footer.tsx`, `src/assets/fonts/`, replace `src/assets/logo.svg`; modify `styles.css`, `CREDITS.md`, `index.html`.

---
### Task 1: Timeline and zones (AC 1.7, 4.1, 4.2)
**Files:** Modify `src/timeline.ts`, `src/timeline.test.ts`; create `src/timeline.zones.test.ts`.
**Interfaces:** Produces `FAMILY_SHOW_MS=300_000`; `Phase` adds `'final'`; `getBoundaries()` gains `countdownStart` (23:30) and `final` (23:59:00; `countdown` key renamed accordingly); `getPhase(now)`, `showOffsetMs(now, 'family'|'midnight')`, `countdownSeconds(now)` (60..1 in `final`), `msToMidnight`.
- [ ] Failing tests: `getPhase` returns `evening` at 21:05:00.000, `family` at 21:04:59.999, `countdown` at 23:30:00.000, `final` at 23:59:00.000, `midnight` at 00:00:00.000, `happy` at 00:10:00.000; `countdownSeconds` is 60 at 23:59:00 and 1 at 23:59:59.5.
- [ ] Zone test file: for `TZ` in `Australia/Sydney`, `America/Los_Angeles`, `Pacific/Auckland` (set `process.env.TZ` in a `beforeAll`, restore after) the same local wall times give identical phase, offset and countdown. Add a grep test that `src/timeline.ts` has no `UTC`/`getTimezoneOffset`/zone names.
- [ ] Run (`pnpm test src/timeline`) expect FAIL; implement; expect PASS.
- [ ] Fix compile fallout (`pnpm lint`): update uses of `countdown` boundary and `final` in `App.tsx`/`Stage.tsx`/views minimally (final renders existing CountdownView until Task 5). Commit.

### Task 2: Running test clock (AC 5.1-5.7)
**Files:** Modify `src/clock/ClockProvider.tsx` and test, `src/testmode/{TestMode,TestPanel}.tsx`, `src/testmode/testmode.test.tsx`.
**Interfaces:** Produces `useNow(): Date`, `useClockControl(): { simulated: boolean; speed: 1|2|3|4|8; playing: boolean; rate: number /* 1 when real, else speed if playing else 0 */; setSpeed(n); play(); pause(); setSimulated(d: Date | null) }`. Internally `now = base + (performance.now()-t0) * rate`, re-based on every speed/play/pause/set call so there is no jump.
- [ ] Failing tests (fake timers): simulated start clamps real now into 31 Dec 12:00 to 1 Jan 01:00 local; play at 1x advances 10 s per 10 s; at 4x advances 40 s; changing 1x to 8x mid-play continues from current value; pause freezes; speed change while paused keeps value; exit (`setSimulated(null)`) returns real clock and `vi.getTimerCount()` has no leftover simulated timers; at 8x with 250 ms real ticks no whole second is skipped from the displayed `countdownSeconds` (tick interval derived from rate, max 100 ms).
- [ ] Failing panel tests: shows local date/time, speed, phase name; speed buttons 1x,2x,3x,4x,8x are `aria-pressed`; presets 23:29:50, 20:59:50, 23:59:50, 00:09:50 plus existing set start; collapsible toggle exists.
- [ ] Run to FAIL; implement `ClockProvider` (replace `override`; migrate callers) and panel; run to PASS. Commit.

### Task 3: Fireworks root cause and fix (AC 1.1-1.6)
**Files:** Modify `src/fireworks/{Fireworks.tsx,engine.ts,draw.ts,script.ts}`, tests `Fireworks.test.tsx`, `engine.test.ts`; update `progress.md`.
**Interfaces:** Consumes `useNow`, `useClockControl().rate`, `showOffsetMs`. Produces `Fireworks` props `{ show: 'family'|'midnight'; reduced: boolean }`; engine `resync(offsetMs)`; canvas size helper `canvasSize(win, dprCap) -> {w,h,dpr}`; script length from `FAMILY_SHOW_MS`/`MIDNIGHT_SHOW_MS`.
- [ ] Step A (investigate, no fixes): write one failing test per hypothesis in spec 1.1 order (stale size after `orientationchange`/`visualViewport` resize; size vs `100dvh`; reduced cap/fallback faint or empty; remount via `key={phase}` with 250 ms ticks and hidden-tab freeze; nothing drawn at 390x844; family show too sparse at small sizes). Mock canvas 2D context to count draws. Run; record which fail and which pass in `progress.md` as confirmed root causes. Commit this first (`wip: repro tests for fireworks`).
- [ ] Failing tests for the AC: at 390x844, 844x390, 820x1180, 1180x820, 1440x900 (set `innerWidth/innerHeight`, dpr 2) backing size = viewport x min(dpr,cap) and >0, and at least one particle drawn within 2 s (fake timers + rAF stub); at 20:59:55 clock passing 21:00 mounts and draws within 1 s without reload; load at 21:02:00 and 00:05:00 joins at correct offset; resize, `orientationchange`, `visualViewport` resize and `visibilitychange` visible resize canvas and call `resync`; reduced motion draws fewer, slower, softer bursts (assert count lower than normal and above zero); canvas missing keeps gradient fallback only then.
- [ ] Implement fixes for the confirmed causes only, plus the listed behaviours; drive the engine from rAF using offset = clock `now` interpolation with `rate`. PASS. Commit.

### Task 4: Sound (AC 2.1-2.7)
**Files:** Create `src/audio/music.ts`, `src/audio/music.test.ts`; modify `AudioProvider.tsx`, `SoundButton.tsx`, `fireworks/sound.ts`, `audio.test.tsx`, `sound.test.tsx`.
**Interfaces:** Produces `scheduleMusic(ctx: AudioContext, show: 'family'|'midnight', offsetMs: number, rate: number, destination: AudioNode): { stop(): void }` (pad + arpeggio, deterministic from script time, starts at `ctx.currentTime` for the given offset); `AudioProvider` exposes `{ enabled, suspended, error, enable(), toggleMute(), canSound }` where `canSound = rate<=2 && rate>0`. localStorage `nye.sound`.
- [ ] Failing tests with a fake `AudioContext` constructor spy: nothing constructed before tap or when no show/not enabled; tap calls `resume()` synchronously in the handler (assert call count inside the click, before awaiting); choice stored; reload with stored true shows "Sound on" and, if context state `suspended`, button reads "Turn on sound"; button visible from 20:30 and 23:30 on the day (not only in shows); with reduced motion a due bang plays; music and bang scheduled on one timeline: bang at script time t is at `ctx.currentTime + (t - offset)/1000/rate` and music at the same base; joining mid-show starts music at the offset; speed 3x+ plays nothing, 2x scales playback rate; missing `AudioContext` and rejected `resume()` show a plain message and do not throw.
- [ ] Run to FAIL; implement; PASS. Keep `tracks.ts` file route as optional override (if non-empty use it). Commit.

### Task 5: Hero countdown and final minute (AC 3.1-3.4, 4.3)
**Files:** Modify `src/views/CountdownView.tsx`, create `src/views/FinalView.tsx`, modify `Stage.tsx`/`App.tsx`, tests `components.test.tsx`/new `countdown.test.tsx`, `styles.css`.
**Interfaces:** Consumes Task 1 `final` phase and `countdownSeconds`. Produces `CountdownView` (h/m/s, zone line "Your time: <Intl zone>", `aria-label`, throttled `aria-live` region updating at most once a minute) and `FinalView` (one huge number 60..1).
- [ ] Failing tests: at 23:30:00 and 23:45:00 the countdown is the first element in the main content, centred class, font size via `clamp()` CSS variable, at viewports 390x844, 844x390, 820x1180, 1440x900; at 23:59:00 `FinalView` shows 60, at 23:59:59 shows 1, at midnight the midnight show mounts; zone text uses `Intl.DateTimeFormat().resolvedOptions().timeZone`; accessible name present; live region not updated each second (advance 10 s, assert announcement count <=1); text/scrim contrast >= 4.5:1 computed from brand tokens (parse `brand.css`).
- [ ] Run FAIL; implement; PASS. Commit.

### Task 6: Brand (AC 6.1-6.6)
**Files:** Create `src/brand.css`, `src/components/Footer.tsx`, `src/assets/fonts/PlusJakartaSans-*.woff2`; replace `src/assets/logo.svg`; modify `styles.css`, `index.html`, `main.tsx` (import `brand.css` once), `CREDITS.md`, `styles.test.ts`.
- [ ] Failing tests: grep that no hex colour appears outside `brand.css` and `draw.ts`; `brand.css` defines colour, radius, spacing, font tokens (names per REQ-7) and `@font-face` with `font-display: swap` and a relative local woff2 URL; no `http` font URL in any css/html; header and happy view show logo with alt "Instantiate"; footer text "An Instantiate app" links `https://instantiate.com.au` with `rel` containing `noopener`, in every phase; copy test fails on "color", "favorite", "center" etc. in `src/**` user-facing strings; jest-axe clean for every view/phase.
- [ ] Run FAIL; implement using REQ-7/issue values. If the woff2 cannot be fetched through the proxy or logo art is absent, draw a wordmark SVG, use the system font stack fallback and record under Needs human. Commit.

### Task 7: Cross-cutting, docs, verify (AC 7.1, 7.2)
**Files:** `src/a11y.test.tsx`, `README.md`, `.asdlc/repo.yaml` (no change expected), `docs/asdlc/work/issue-7/progress.md`.
- [ ] Add any missing viewport tests for 1.2, 3.1, 6.4 (phone/tablet/desktop) and a traceability table (criterion to test file) in `progress.md`.
- [ ] Run `pnpm lint && pnpm test && pnpm build`; all pass. Update README (test mode speeds, sound, tz). Progress "Needs human": real-device checks (phone/tablet/desktop, iOS Safari audio), music is synthesised (supply CC0/CC-BY tracks if real music wanted). Commit.

## Self-review
Spec coverage: 1 -> T3, 2 -> T4, 3 and 4.3 -> T5, 4.1/4.2/1.7 -> T1, 5 -> T2, 6 -> T6, 7 -> T7. Names consistent: `final`, `rate`, `countdownStart`, `nye.sound`.
