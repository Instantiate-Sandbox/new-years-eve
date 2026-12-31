# Realistic Fireworks and Crowd Silhouettes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (strategy: inline) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fireworks rise from the ground as decelerating shells, burst in the top half and fall slowly under gravity, with a static crowd of silhouettes along the bottom.

**Architecture:** The engine derives shells statelessly from the simulated clock and the script (shell visible while `t - rise <= sim < t`), so `resync`, scrub and mid-show join stay exact. Burst particles keep the existing model with slower, longer-lived constants exported for tests. `Crowd` is a static inline SVG mounted in `Stage` for `family`/`midnight`, layered between dim and canvas.

**Tech Stack:** React, TypeScript, Vite, Vitest + Testing Library (jsdom), canvas 2D, pnpm.

**Spec:** `docs/asdlc/work/issue-14/spec.md`

## Global Constraints

- No new dependencies, no sound, no WebGL, canvas 2D only; crowd is static (no animation).
- Launch `t` in the script is the BURST time; shell starts at `t - rise`; rise 1200-1800 ms, ease-out.
- Every launch `y <= 0.5`. Launches within 300 ms of each other are >= 120 ms apart; the script stays deterministic per seed.
- Burst life 3000-4500 ms (full); gentle is longer; gentle speed <= 0.6x full; median burst speed >= 35% lower than today's.
- z-index order: dim 2 < crowd 3 < fireworks canvas 4 < ticker/plug 5 < overlay 6 < footer 7 < banner 8. Crowd and canvas `pointer-events: none`.
- Crowd: `position: fixed`, full width, bottom `var(--bar-h)`, height `clamp(...)` about 10-14vh, fill `var(--crowd)` (near-black navy, defined in `brand.css`), `aria-hidden="true"`, >= 12 silhouettes of varied height, >= 1 with a raised arm or phone.
- Existing banner, dim, test-mode (`?test=NYE2026`), timeline, show-fallback tests pass unchanged except z-index assertions. Keep `MAX_PARTICLES`, `reducedCap`, `resync` behaviour.
- Commands: `pnpm lint`, `pnpm test`, `pnpm build` (typecheck and coverage are null in `.asdlc/repo.yaml`; `lint` is `tsc --noEmit`).

## Review Focus

- Burst at show offset < rise (first launches): shell starts at 0 with a shorter rise, no negative start (test in Task 1).
- Backward scrub then forward to the same time gives identical shells and particles (Task 1).
- Joining mid-show via `stepTo(X)` equals stepping 0 to X for shells and particles (Task 1).
- Two launches at identical `t` after stagger are distinct and ordered, not dropped, and `t <= lengthMs - 1` (Task 2).
- Reduced motion with `draw`: no trail strokes, no flicker, but still something drawn during a launch window (Task 3).
- Canvas-unavailable fallback still shows the crowd and does not throw (Task 4).

---

### Task 1: Engine shell phase and slower burst constants

**Files:**
- Modify: `src/fireworks/engine.ts`, `src/fireworks/engine.test.ts`

**Interfaces:**
- Produces (exported from `engine.ts`):
  - `export type Shell = { x: number; y: number; py: number; progress: number; color: string; gentle: boolean }` (y normalised, ground = 1.0; `py` = previous-step y for the tail; `progress` 0..1 of rise)
  - `export const RISE_MIN_MS = 1200; RISE_MAX_MS = 1800;`
  - `export const BURST_SPEED = { min: number; max: number }` and `BURST_LIFE = { min: 3000; max: 4500 }`, `GENTLE_SPEED_FACTOR = 0.5`, `GENTLE_LIFE_FACTOR = 1.3`
  - `export function riseMs(index: number): number` deterministic, in [1200, 1800] (via `mulberry32`)
  - `MAX_LIFE_MS = RISE_MAX_MS + BURST_LIFE.max * GENTLE_LIFE_FACTOR` (replaces 4500)
  - engine gains `shells(): Shell[]`; `particles()`, `stepTo`, `resync`, `time` unchanged.
  - Ease-out: `y = 1 - (1 - y0) * easeOutCubic(progress)` form, i.e. y(progress) = 1 + (burstY - 1) * (1 - (1 - progress)^3); x constant at launch x.

- [ ] **Step 1: Write failing tests** in `engine.test.ts` (one per bullet, using a hand-made script, e.g. `[{t:3000,x:.4,y:.3,color:'#fff',size:1,kind:'peony'}]`):
  - `shell exists in [T - rise, T) and is gone at T` (AC1/3): at `stepTo(T - 100)` `shells().length===1`, `shells()[0].y` in `(0.3, 1.0]`, x within 0.01 of 0.4; at `stepTo(T + 32)` `shells()` is empty and particles exist.
  - `shell y never increases` across 16 ms steps, ending near burst y.
  - `rise time in 1200..1800 for 50 indices` using `riseMs`.
  - `shell decelerates`: dy over the first quarter of the rise > dy over the last quarter.
  - `burst particles originate at launch point`: at first step after T mean particle y within 0.02 of burst y; later mean y is larger than at T + 1500 vs T + 200 only after expansion (assert mean y at T+3000 > mean y at T+200).
  - `constants`: median speed from a 'peony' burst is >= 35% below the old median (old values: speed `0.00008 + rnd*0.00016`, median about 0.00016 before size factor; hard-code 0.00016 as the baseline), burst life in `[3000,4500]` for full, and gentle life > full; gentle max speed <= 0.6 x full max speed.
  - `early launch clamp`: launch with `t = 500` has a shell at `stepTo(100)` and its start is 0 (no shell y above 1 or NaN).
  - `scrub back then forward equals fresh` and `join at X equals step 0..X` comparing `JSON.stringify` of `shells()` and `particles()`.
  - Update existing MAX_LIFE_MS / cap / resync tests to the new constants.
- [ ] **Step 2:** Run `pnpm test src/fireworks/engine.test.ts`. Expected: new tests FAIL (missing exports).
- [ ] **Step 3: Implement** in `engine.ts`: shell derivation function `shellsAt(sim)` scanning script launches with `start = max(0, t - riseMs(i)) <= sim < t` (use the shortened rise `t - start` for progress; keep per-index scan bounded by tracking the first index whose `t > sim - 0`; the script is sorted and small). Burst spawn stays at `script[next].t < sim`. Lower speed (min about 0.00004, max about 0.00009 for the base peony range; scale the per-kind overrides by the same ~0.5 factor) and set life 3000-4500 (per kind within that range; `crackle` may stay shorter but its life must not break the AC5 range assertion, so assert on peony/willow/ring/chrysanthemum/palm). Gentle uses `GENTLE_SPEED_FACTOR` and `GENTLE_LIFE_FACTOR`. Keep gravity, with the initial radial expansion preserved (damping 0.995 stays).
- [ ] **Step 4:** Run the same test file. Expected: PASS.
- [ ] **Step 5: Commit** `git add src/fireworks/engine*.ts && git commit -m "feat: rising shells and slower bursts in fireworks engine"` then push the branch.

### Task 2: Script bursts in top half with stagger

**Files:**
- Modify: `src/fireworks/script.ts`; tests in `src/fireworks/engine.test.ts` (or a new `script.test.ts` if none exists)

**Interfaces:**
- Consumes: nothing new. Produces: `buildScript(show, lengthMs, seed?, intensity?) : Launch[]` same signature; `t` is burst time.

- [ ] **Step 1: Failing tests** `script.test.ts`: `every launch y <= 0.5 for family and midnight`; `launches within 300ms are >= 120ms apart`; `buildScript is deterministic (deepEqual twice)`; `all t within [0, lengthMs-1]` and sorted; `first launch t >= 0`.
- [ ] **Step 2:** Run `pnpm test src/fireworks`. Expected: y and stagger tests FAIL (subdued y reaches 0.55, `i * 150` and finale 120 ms overlaps).
- [ ] **Step 3: Implement** in `script.ts`: subdued y becomes `0.3 + rnd() * 0.2`; add a final pass over the sorted list that bumps each launch `t` to at least `prev.t + 120` when `t - prev.t < 300`, clamps with `Math.min(end, ...)` and drops nothing; re-sort is not needed because the pass is monotone. Leave kinds, colours, timings otherwise as is. If a clamp at `end` would break the 120 ms rule, drop that tail launch only (document with a comment).
- [ ] **Step 4:** Run `pnpm test src/fireworks`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: keep bursts in the top half and stagger launches`, push.

### Task 3: Draw shell tail, burst trails, glow, fade

**Files:**
- Modify: `src/fireworks/draw.ts`, `src/fireworks/Fireworks.tsx`, `src/fireworks/Fireworks.test.tsx`; add `src/fireworks/draw.test.ts`

**Interfaces:**
- Consumes: `Shell` from Task 1.
- Produces: `draw(ctx, particles: Particle[], reduced: boolean, dpr = 1, shells: Shell[] = []): void` (new trailing optional arg keeps current callers valid).

- [ ] **Step 1: Failing tests** `draw.test.ts` with a mock context (object of `vi.fn()` methods, canvas 200x100): `draws a tail for each shell` (stroke or createLinearGradient called once per shell); `trail particle draws a line` (moveTo+lineTo+stroke); `young particle draws glow circle` (an extra `arc` with radius > core); `alpha reaches 0 at end of life` (globalAlpha set to 0 or particle skipped for age == life); `reduced: no stroke for trail particles and no sine flicker` (stroke not called for particles; alpha constant for equal k); `reduced shell draws a soft circle, no tail line`.
  Also a `Fireworks.test.tsx` assertion that the loop passes `engine.shells()` to `draw` (spy on the draw module).
- [ ] **Step 2:** Run `pnpm test src/fireworks`. Expected: FAIL.
- [ ] **Step 3: Implement** in `draw.ts`: shell tail as a line from `(x, py)` to `(x, y)` with a fading gradient (full mode) with a bright head dot; reduced mode draws one soft circle only. Burst trails longer via existing `px/py`, glow radius `r * 3.2` for `k > 0.5`; ease alpha with `k` squared near end. Keep the `reduced` branch. In `Fireworks.tsx` pass `engine.shells()` to `draw`.
- [ ] **Step 4:** Run `pnpm test src/fireworks`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: draw shells, glow and fade`, push.

### Task 4: Crowd component, CSS, layering, Stage mount

**Files:**
- Create: `src/components/Crowd.tsx`, `src/components/Crowd.test.tsx`
- Modify: `src/components/Stage.tsx`, `src/components/Stage.test.tsx`, `src/styles.css`, `src/brand.css`, `src/styles.test.ts`, `src/a11y.test.tsx` (only if it needs the new element)

**Interfaces:**
- Produces: `export function Crowd(): JSX.Element` root `<div className="crowd" aria-hidden="true"><svg viewBox="0 0 1200 120" preserveAspectRatio="xMidYMax slice">…</svg></div>`; each silhouette a `<g className="crowd-person">` (head circle + body path), at least 12, heights varied, at least one with a raised arm or phone (`data-raised`). Fill `var(--crowd)`. No focusable children. Positions come from a fixed constant array (static, no randomness).

- [ ] **Step 1: Failing tests:**
  - `Crowd.test.tsx`: `has aria-hidden and no focusable children`; `renders at least 12 silhouettes`; `silhouette heights vary` (distinct heights >= 3); `at least one raised arm` (`[data-raised]`).
  - `Stage.test.tsx`: `renders crowd for family and midnight`; `no crowd for before, day, evening, waiting, final` (use the real phase names in `timeline.ts`); `crowd renders when canvas is unavailable` (existing fallback setup).
  - `styles.test.ts`: update the canvas z-index assertion to 4; add `.fireworks-dim` 2 < `.crowd` 3 < `.fireworks-canvas` 4 < `.ticker`/`.plug` 5 < `.overlay` 6 < `.brand-footer` 7 < `.banner` 8; `.crowd` has `position: fixed`, `pointer-events: none`, `bottom: var(--bar-h)`, a `clamp(` height, `fill`/colour via `var(--crowd)`; `brand.css` defines `--crowd`.
- [ ] **Step 2:** Run `pnpm test src/components src/styles.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** `Crowd.tsx`; add `.crowd { position: fixed; left: 0; right: 0; bottom: var(--bar-h); height: clamp(10vh, 12vh, 14vh); z-index: 3; pointer-events: none; }` and `.crowd svg { width: 100%; height: 100%; display: block; fill: var(--crowd); }` to `styles.css`; change `.fireworks-canvas, .show-fallback` z-index 3 to 4; add `--crowd: #05091a;` (near-black navy) beside the other colour variables in `brand.css`; mount `{(phase === 'family' || phase === 'midnight') && <Crowd />}` in `Stage.tsx` after `DimOverlay` and before `Fireworks`. Check the carousel controls rule at `styles.css:36` (z-index 4, `position: absolute` in the stage): confirm the canvas at 4 does not hide them, since the canvas has `pointer-events: none`, add a test comment only if this holds; otherwise apply the spec fallback (crowd z2 after dim in DOM order).
- [ ] **Step 4:** Run `pnpm test src/components src/styles.test.ts src/a11y.test.tsx`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: crowd silhouettes layered under fireworks`, push.

### Task 5: Full gates and hand-off notes

**Files:**
- Modify: `docs/asdlc/work/issue-14/progress.md` (and `verify.md` in the verify phase)

- [ ] **Step 1:** Run `pnpm lint`, `pnpm test`, `pnpm build`. Expected: all exit 0. Fix any regressions in `App.test.tsx`, `Fireworks.devices.test.tsx`, `a11y.test.tsx`, test-mode tests (these must pass unchanged apart from AC12 z-index updates).
- [ ] **Step 2:** Add "Needs human" note in `progress.md`: eyeball the show on desktop and mobile (no browser in the worker).
- [ ] **Step 3: Commit** `chore: issue 14 gates green`, push.

## Self-Review

- Coverage: AC1-4, 9 -> Task 1; AC3 y clamp, AC7 -> Task 2; AC5-6 -> Task 1 (constants, gentle) and Task 3 (reduced drawing); AC8 -> Task 3; AC10-13 -> Task 4; AC14-15 -> Tasks 4-5.
- Names consistent: `Shell`, `shells()`, `riseMs`, `RISE_MIN_MS/RISE_MAX_MS`, `BURST_SPEED`, `BURST_LIFE`, `MAX_LIFE_MS`, `Crowd`, `--crowd`.
