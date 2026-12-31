# Immersive Visual Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (brief says inline) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax. Checkpoint (asdlc:checkpoint: commit `wip:` and push `asdlc/issue-5`) after every task.

**Goal:** Replace the Accordion/Harbour stage with a full-screen looping carousel of SVG-backed Australian story panels, overlaid with an upgraded canvas fireworks show and synthesised sounds, plus `?test=NYE2026` test mode.

**Architecture:** `Stage` (new) = `Carousel` + optional `Fireworks` overlay, rendered in every phase; Countdown/Happy/Greeting views become overlays above it. Fireworks code in `src/fireworks/*` is upgraded (intensity, cap, DPR, sound hooks). Carousel is in-house, no new runtime deps.

**Tech Stack:** React 18, Vite, TypeScript, Vitest + Testing Library (jsdom). `pnpm lint` = `tsc --noEmit`, `pnpm test`, `pnpm build`.

**Spec:** docs/asdlc/work/issue-5/spec.md

## Global Constraints
- No new runtime dependencies; no backend, cookies, tracking. `jest-axe` (devDependency only) is allowed for AC7; install via pnpm proxy. If it can't be installed, use `axe-core` directly, and note it in progress.md.
- `timeline.ts` unchanged (local time; family show `FAMILY_SHOW_MS` 180 000; midnight `MIDNIGHT_SHOW_MS` 600 000). Tracks/countdown/greeting content unchanged.
- Do not edit `.github/workflows/**` or `infra/**` (protected).
- Backdrops: static `.svg` in `src/assets/panels/`, each < 150 KB, no scripts or external refs, rendered via `<img>`.
- Particle cap: full ≤ 2500, reduced ≤ 40% of that (1000). Auto-advance 15 000 ms. Swipe threshold 50 px. Arrow buttons ≥ 44×44 px.
- Link attrs: `target="_blank" rel="noopener noreferrer"`; loved-panel sources start `https://en.wikipedia.org/wiki/`.
- Test-mode param: `?test=NYE2026` exactly.

## Review Focus
- Show window boundary: panel changes at the instant 21:03:00 / 00:10:00 must unmount the canvas cleanly (no rAF leak). Test: unmount cancels `requestAnimationFrame`.
- Image load error: panel text stays and gradient shows (no crash). Test: fire `error` on `<img>`.
- Carousel with a single panel or window blur: keys at wrap, `Next` from the last panel goes to the first (test last→first and first→last).
- `?test=` with wrong/empty/array-like values (`nope`, ``, `NYE2026x`) leaves no clock override and no panel.
- `AudioContext` undefined (old browsers / jsdom): firework sound is a silent no-op, not a throw.

## File Structure
- Create `src/content/panels.ts` (replaces `screens.ts`), `src/assets/panels/*.svg` (16), `src/components/Carousel.tsx`, `src/components/Stage.tsx`, `src/fireworks/Fireworks.tsx`, `src/fireworks/sound.ts`, `src/testmode/useTestParam.ts`, `scripts/check-panels` is NOT needed (tests cover it).
- Modify `src/fireworks/{script,engine,draw}.ts`, `src/App.tsx`, `src/views/*`, `src/testmode/TestMode.tsx`, `src/styles.css`, `.asdlc/repo.yaml` (notes only), tests.
- Delete (after replacement tests exist) `Accordion.tsx`, `components/art/`, `scene/Harbour.tsx`, `testmode/CodePrompt.tsx`, `TestModeButton.tsx`, `content/screens.ts`, `views/ShowView.tsx`.

---

### Task 1: Panel content data

**Files:** Create `src/content/panels.ts`, `src/content/panels.test.ts`.

**Interfaces:**
- Produces: `export type Panel = { id: string; kind: 'story' | 'loved'; title: string; body: string; image: string; source?: string }`; `export const panels: Panel[]`. `image` is an imported SVG URL (`import x from '../assets/panels/<id>.svg'`), so Task 2 files must exist; create 16 placeholder-valid minimal SVGs here, replaced in Task 2.

- [ ] **Step 1: Failing test** `panels.test.ts`: `panels.length >= 16`; the 10 supplied story titles are present (exact titles from qa.md Q1.5: Gout Gout…, Austin Appelbee…, Women's T20 World Cup, Socceroos, Australia–EU FTA, Brisbane Lions… plus the remaining four from qa.md; copy verbatim); ≥5 `kind==='loved'` each with `source` matching `/^https:\/\/en\.wikipedia\.org\/wiki\/./`; every panel has non-empty title/body/image; ids unique.
- [ ] **Step 2:** Run `pnpm test src/content/panels.test.ts`; expect FAIL (module missing).
- [ ] **Step 3:** Implement `panels.ts`: 10 story panels (text from qa.md Q1.5, condensed to 2–3 sentences, facts as supplied) and 6 loved panels (Uluru, Great_Barrier_Reef, Sydney_Opera_House, Bondi_Beach, Tasmania, Koala) with 2–3 sentence positive text.
- [ ] **Step 4:** Test passes. Also assert (AC3) with `fs.existsSync` that each backdrop file exists, size < 150 KB and contains no `<script`.
- [ ] **Step 5:** Commit `feat: panel content`.

### Task 2: SVG backdrops

**Files:** Create/overwrite `src/assets/panels/<id>.svg` ×16 (viewBox `0 0 1600 900`, `preserveAspectRatio="xMidYMid slice"`).

**Interfaces:** Consumes the ids in `panels.ts`.

- [ ] **Step 1:** Extend `panels.test.ts` (AC3): each SVG parses as XML, has ≥3 `<linearGradient|radialGradient>`/`<g>` layers, ≤1 `<filter>` for grain plus at most 2 for glow, no `href="http`.
- [ ] **Step 2:** Run; expect FAIL on placeholders.
- [ ] **Step 3:** Author each SVG as layered art: sky gradient, distant silhouettes, mid and foreground shapes, a glow or star layer, a feTurbulence grain overlay at low opacity. Themes: sport/people stories use night-stadium, ocean or track motifs; trade/FTA uses harbour and shipping lights; loved panels use their landmark silhouette (Uluru, reef, Opera House sails, Bondi curve, Tasmanian peaks, gum trees + koala). Keep filters few (mobile performance).
- [ ] **Step 4:** Tests pass; `pnpm build` succeeds.
- [ ] **Step 5:** Commit `feat: panel backdrops`.

### Task 3: Carousel component

**Files:** Create `src/components/Carousel.tsx`, `src/components/Carousel.test.tsx`.

**Interfaces:**
- Consumes: `panels`, `Panel`, `useReducedMotion()`.
- Produces: `export function Carousel(props: { panels?: Panel[]; autoAdvanceMs?: number; children?: ReactNode })` (default `panels`, 15000). Root `<section role="region" aria-roledescription="carousel" aria-label="Australian stories" className="carousel">`; each panel `<div role="group" aria-roledescription="slide" aria-label="n of N" data-active aria-hidden={!active} inert>`; buttons "Previous panel", "Next panel", "Pause auto-advance"/"Play auto-advance", dots as buttons "Go to panel n". Root carries class `is-reduced` when reduced motion; panel transition class `fade` (auto) / `slide` (manual, never when reduced).

- [ ] **Step 1: Failing tests** (user-event + fake timers): first panel active on mount (AC1); Next/Previous clicks, ArrowRight/ArrowLeft keydown on root, touch swipe (`touchStart` clientX 200 → `touchEnd` 100 ⇒ next; 100→200 ⇒ prev; delta 30 ⇒ no change) (AC4); wraps last→first and first→last; after `advanceTimersByTime(15000)` panel 2 active with `fade`; any manual input then +60 s no change (AC5); pause button stops/resumes timer; with `matchMedia` reduce, no `slide` class and auto-advance still works (AC6); ARIA attributes (AC7); image `error` event keeps title text; first `<img>` `loading="eager"`, others `loading="lazy"`, `decoding="async"`; source link attributes; story without source shows "Supplied story".
- [ ] **Step 2:** Run; FAIL.
- [ ] **Step 3:** Implement. Index state + `mode: 'auto'|'manual'` ; auto timer via `setInterval`/effect keyed on index and `autoOn`; manual input sets `autoOn=false` permanently; eyebrow "2026 story" or "Loved about Australia"; card with title, body, source; `children` rendered as overlay slot above panels.
- [ ] **Step 4:** Tests pass.
- [ ] **Step 5:** Commit `feat: carousel`.

### Task 4: Fireworks engine upgrade (intensity, cap, kinds)

**Files:** Modify `src/fireworks/script.ts`, `engine.ts`, `draw.ts`, `engine.test.ts`; add `script.test.ts`.

**Interfaces:**
- Produces: `buildScript(show, lengthMs, seed?, intensity?: 'subdued'|'full')` (default: `family→subdued`, `midnight→full`); `Launch.kind` adds `'chrysanthemum' | 'palm' | 'crackle'`; `createEngine(script, opts?: { cap?: number })` default cap 2500; `particles()` never exceeds cap (drop/skip new particles beyond cap). Export `MAX_PARTICLES = 2500`, `reducedCap = Math.floor(MAX_PARTICLES * 0.4)`. `draw(ctx, ps, reduced, dpr = 1)`: additive glow (`globalCompositeOperation='lighter'`), trails, sparkle fade; `Launch` gains `size: number` (burst radius scale).

- [ ] **Step 1: Failing tests:** subdued `buildScript` has fewer launches and smaller mean `size` than full for the same length (AC8); existing determinism test still passes; engine fed 200 simultaneous launches never exceeds 2500 particles over 5 s of stepping, and with `cap: 1000` never exceeds 1000 (AC10); `stepTo` fast-forward unchanged (AC9).
- [ ] **Step 2:** Run; FAIL.
- [ ] **Step 3:** Implement the above; keep the sim deterministic (same rnd seeding); draw uses `ctx.save/restore`, no per-frame allocations beyond arrays.
- [ ] **Step 4:** Tests pass.
- [ ] **Step 5:** Commit `feat: fireworks engine upgrade`.

### Task 5: Firework sound

**Files:** Create `src/fireworks/sound.ts`, `sound.test.ts`.

**Interfaces:**
- Produces: `createFireworkSound(getCtx: () => AudioContext | null): { play(kind: Launch['kind'], size: number): void }` synthesises thump (low sine + decay), crackle (noise burst), whistle (rising sine) with a master gain ≤ 0.25. Returns silently when `getCtx()` is null or `AudioContext` is missing. `AudioProvider` additionally exposes `fireworkSound: { play } | null` (null unless `enabled && !muted`) via `useAudio()`, creating one shared `AudioContext` lazily on `enable()`.

- [ ] **Step 1: Failing tests** with a mocked AudioContext (createOscillator/createGain/createBufferSource stubs): `play` creates nodes and calls `start`; null ctx → no throw (Review Focus); provider returns `fireworkSound === null` before enable and when muted.
- [ ] **Step 2:** Run; FAIL.
- [ ] **Step 3:** Implement in `sound.ts` and extend `AudioProvider.tsx` (existing `audio.test.tsx` must keep passing).
- [ ] **Step 4:** Tests pass.
- [ ] **Step 5:** Commit `feat: synthesised firework sound`.

### Task 6: Fireworks overlay component

**Files:** Create `src/fireworks/Fireworks.tsx`, `Fireworks.test.tsx`.

**Interfaces:**
- Consumes: `buildScript`, `createEngine`, `draw`, `showOffsetMs`, `useNow`, `useAudio().fireworkSound`, `useReducedMotion`.
- Produces: `export function Fireworks(props: { show: 'family' | 'midnight' })` renders `<canvas className="fireworks-canvas" data-intensity="subdued|full" aria-hidden="true">` (full-viewport, `pointer-events: none`), keyed by `show` only (persists across panel changes). Logic lifted from `ShowView` (clock interpolation, mid-show fast-forward, `show-fallback` when no 2d context). DPR scaling `Math.min(devicePixelRatio, 2)`. Reduced motion: engine cap = `reducedCap`, no sound. Sound triggered once per launch whose `t` passes between frames (track an `emitted` index; fast-forward on join must NOT replay sounds).

- [ ] **Step 1: Failing tests** (mock `getContext`, rAF): canvas has `data-intensity` subdued for family, full for midnight (AC8); canvas element identity is the same after re-render with a new `now` (AC9); mock sound `play` called once per launch crossed, not for launches before join offset; none when `fireworkSound` null or reduced (AC11); unmount cancels rAF (Review Focus); no context → `show-fallback`.
- [ ] **Step 2:** Run; FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Tests pass.
- [ ] **Step 5:** Commit `feat: fireworks overlay`.

### Task 7: Stage wiring, phases and overlays

**Files:** Create `src/components/Stage.tsx`; modify `src/App.tsx`, `CountdownView.tsx`, `HappyView.tsx`, `GreetingView.tsx`, `Ticker`/`Plug` use; rewrite `src/App.test.tsx`, `src/a11y.test.tsx`, `src/views/ShowView.test.tsx` → `Stage.test.tsx`; delete obsolete files listed in File Structure.

**Interfaces:**
- Consumes: `Carousel`, `Fireworks`, `getPhase`.
- Produces: `export function Stage(props: { phase: Phase; children?: ReactNode })`: always `<Carousel>`; `<Fireworks show=…>` only when phase is `family`/`midnight`; `children` (overlay views) rendered above. `AppView` renders `<Stage phase>` with `<Ticker/>`, `<Plug/>` slim overlays and the phase's overlay view (countdown/happy/greeting) as children; keep `data-view` attributes tests rely on.

- [ ] **Step 1: Failing tests:** for each phase (before, day, family, evening, countdown, midnight, happy, greeting) the carousel region renders with panel 1 active, SoundButton and MiniPlayer present (AC1); canvas present only for family (`data-intensity=subdued`, at 21:00:30) and midnight (`full`, at 00:00:30), absent at 20:59, 21:03:00, 00:10:00 (AC8, boundary); countdown number still shown; jest-axe `toHaveNoViolations` for each phase and for the Carousel (AC7).
- [ ] **Step 2:** Run; FAIL.
- [ ] **Step 3:** Implement; remove old components only after the new tests are green; `screens.ts` removed.
- [ ] **Step 4:** `pnpm lint && pnpm test` pass.
- [ ] **Step 5:** Commit `feat: wire carousel stage into all phases`.

### Task 8: `?test=NYE2026` test mode

**Files:** Create `src/testmode/useTestParam.ts`; modify `TestMode.tsx`, `testmode.test.tsx`; delete `CodePrompt.tsx`, `TestModeButton.tsx`.

**Interfaces:**
- Produces: `export function useTestParam(search?: string): boolean` returns true only if `new URLSearchParams(search ?? location.search).get('test') === 'NYE2026'`. `TestMode` renders `TestPanel` directly and applies the clock override (clamped as before) once when true, otherwise renders `null`.

- [ ] **Step 1: Failing tests:** `?test=NYE2026` → panel visible and override active; `''`, `?test=nope`, `?test=NYE2026x`, `?test=` → no panel, no button, no "code" prompt, real clock (AC12; Review Focus).
- [ ] **Step 2:** Run; FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Pass. Preserve TestPanel preset behaviour tests.
- [ ] **Step 5:** Commit `feat: discreet test URL param`.

### Task 9: Responsive CSS and accessibility pass

**Files:** Modify `src/styles.css`; create `src/styles.test.ts`, `src/content/contrast.test.ts`.

- [ ] **Step 1: Failing tests:** `styles.test.ts` reads `styles.css` text and asserts: `.carousel` / `.carousel-panel` use `100dvh` and `100vw`; `overflow-x: hidden` on `html, body, #root`; `env(safe-area-inset-bottom)` present; `.carousel-btn` `min-width: 44px; min-height: 44px`; `:focus-visible` outline rule; `@media (prefers-reduced-motion: reduce)` disables transform transitions; `.fireworks-canvas` has `pointer-events: none`; mobile `@media (max-width: 600px)` makes the card a bottom sheet (AC13). `contrast.test.ts` computes WCAG ratio for the card text/scrim colour tokens exported from CSS custom properties (parse `--card-bg`, `--card-fg`) ≥ 4.5 (AC14), and link colour on card ≥ 4.5.
- [ ] **Step 2:** Run; FAIL.
- [ ] **Step 3:** Implement CSS: midnight-blue/gold palette, serif headings, glowing card with solid scrim, crossfade/slide transitions, dots, and `.is-reduced` fade-only; remove styles for deleted components.
- [ ] **Step 4:** Pass.
- [ ] **Step 5:** Commit `feat: responsive styling and a11y`.

### Task 10: Full verification and notes

- [ ] **Step 1:** Run `pnpm lint`, `pnpm test`, `pnpm build`; all must pass (AC15). Confirm every removed component has a replacement test (list in progress.md).
- [ ] **Step 2:** Check bundle: `ls -l dist/assets | sort` shows each SVG < 150 KB.
- [ ] **Step 3:** Update `.asdlc/repo.yaml` comments only if commands changed (they should not). Write `verify.md` mapping AC1–15 to tests. In progress.md under "Needs human": visual quality and real-device responsive/ fireworks performance check (no browser in worker); firework sound audible check.
- [ ] **Step 4:** Commit `chore: verification notes`.
