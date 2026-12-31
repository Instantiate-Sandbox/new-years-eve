# Fireworks replay on visit: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (brief says `strategy: inline`) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** After the real midnight show, replay its last 60 s at 8x once per session, then show the message and settle the background to 90% opacity.

**Architecture:** A pure `replay.ts` (constants, offset mapping, session flag) feeds a `Fireworks` replay mode (same engine and script, a different time source, a 1x tail until empty). A `useReplay` state machine (`idle → playing → message → settling → done`) is created in `AppView`, shared via a small context so `TestPanel` can force it, and drives `Stage`/`HappyView`/CSS.

**Tech Stack:** React 18 + Vite + TS, Vitest + Testing Library (jsdom), jest-axe. No new dependencies.

**Spec:** docs/asdlc/work/issue-23/spec.md

## Global Constraints
- `REPLAY_WINDOW_MS = 60_000`, `REPLAY_SPEED = 8`, `REPLAY_BG_OPACITY = 0.9`, all in `src/fireworks/replay.ts`. Replay duration is 7 500 ms. Offset is `MIDNIGHT_SHOW_MS - 60_000 + 8 * t`.
- Session key is `sessionStorage['nye:replay-seen'] = '1'`. Fall back to an in-memory flag if sessionStorage throws.
- Test controls are gated by exact `?test=NYE2026` (`useTestParam`); `replay=1` is ignored without it.
- Engine determinism and the script stay unchanged. `Fireworks` default is `mode='live'`, so existing tests pass untouched.
- Canvas, dim overlay and the hint are `aria-hidden`, except the `role="status"` text. Skip never calls `preventDefault`. Brand styles only.
- Safety timeout is 15 s: it forces `done`.
- Commands (`.asdlc/repo.yaml`): `pnpm test`, `pnpm lint`, `pnpm build`. Do not edit repo.yaml.

## Review Focus
- Visitor is on the page when `midnight` → `happy` (no replay, flag set): Task 3.
- sessionStorage throws (privacy mode): Task 1 and Task 3.
- Tab hidden for more than 7.5 s mid-replay (resync, no restart): Task 2.
- Unmount mid-replay (no state updates, rAF cancelled): Task 2 and Task 3.
- Canvas context null (fallback still reaches message and done): Task 2 and Task 3.
- Skip pressed twice or after `done` (listener removed, idempotent): Task 4.

---

### Task 1: Replay constants, mapping and session flag

**Files:**
- Create: `src/fireworks/replay.ts`, `src/fireworks/replay.test.ts`

**Interfaces:**
- Produces:
  - `REPLAY_WINDOW_MS`, `REPLAY_SPEED`, `REPLAY_BG_OPACITY`, `REPLAY_DURATION_MS`, `REPLAY_SAFETY_MS`.
  - `replayOffsetMs(elapsedMs: number): number`, which clamps at `MIDNIGHT_SHOW_MS`.
  - `hasSeenReplay(): boolean` and `markReplaySeen(): void`.
  - `_resetReplayMemory(): void` for tests.

- [ ] **Step 1: Write the failing tests.** Test names:
  - `replayOffsetMs(0)===540000`.
  - `replayOffsetMs(7500)===600000`.
  - `replayOffsetMs(3750)===570000`.
  - `replayOffsetMs(99999)===600000`.
  - `markReplaySeen` sets `sessionStorage['nye:replay-seen']==='1'`, and `hasSeenReplay()` is then true.
  - With `Storage.prototype.getItem` and `setItem` spied to throw, `markReplaySeen()` then `hasSeenReplay()` is true (in-memory), and nothing throws.
- [ ] **Step 2:** Run `pnpm test src/fireworks/replay.test.ts`. Expect FAIL (module missing).
- [ ] **Step 3: Implement** `replay.ts` with the signatures above. Wrap storage access in try/catch and keep a module-level boolean.
- [ ] **Step 4:** Run the test. Expect PASS.
- [ ] **Step 5:** Run `git add -A && git commit -m "feat(replay): constants, offset mapping and session flag"`. Then run `git push`.

### Task 2: `Fireworks` replay mode

**Files:**
- Modify: `src/fireworks/Fireworks.tsx`, `src/fireworks/engine.ts` (add `isEmpty(): boolean` returning no particles and no shells)
- Test: `src/fireworks/Fireworks.replay.test.tsx` and an `isEmpty` case in `engine.test.ts`. Mirror the mocking (canvas ctx, rAF, fake timers) in `Fireworks.test.tsx`.

**Interfaces:**
- Consumes: Task 1 `replayOffsetMs`, `REPLAY_DURATION_MS`.
- Produces: `Fireworks({ show, mode?: 'live'|'replay', onWindowEnd?: () => void, onSettled?: () => void })`. Replay mode ignores `getNow` and uses `performance.now()` elapsed since mount (injectable via the existing fake timers). It always uses `show='midnight'`.
  - For `elapsed < 7500`, it calls `engine.stepTo(replayOffsetMs(elapsed))`, capped to a few steps per frame.
  - At 7500 it calls `onWindowEnd` once. It then keeps stepping at 1x, `engine.stepTo(600000 + (elapsed-7500))`, until `engine.isEmpty()`.
  - It then adds a `fading` class (about 1 s) and calls `onSettled` once.
  - The canvas root unmounts at the end of the fade (the parent controls this via `onSettled`).

- [ ] **Step 1: Write the failing tests:**
  - After 3 750 ms of fake clock, the `engine.stepTo` spy's last arg is about 570 000. Spy on `createEngine` via `vi.mock`, or inspect the draw calls.
  - `onWindowEnd` fires once at 7 500 ms.
  - `onSettled` does not fire while the engine has particles, and fires once after the engine is empty.
  - Hidden→visible after 20 s of clock moves straight to the tail and does not restart.
  - Unmount mid-replay cancels rAF, and no callback fires afterwards.
  - `getContext` returning null renders `show-fallback`, and `onWindowEnd` and `onSettled` still fire on timers (7.5 s, then the tail bounded by `MAX_LIFE_MS`).
  - The default `mode` still passes the existing `Fireworks*.test.tsx` suites.
- [ ] **Step 2:** Run `pnpm test src/fireworks`. Expect FAIL on the new tests only.
- [ ] **Step 3: Implement** a replay branch in the existing effect (replace `offset`; keep draw and resize). Use the gentle and reduced cap as today. Add `engine.isEmpty`.
- [ ] **Step 4:** Run `pnpm test src/fireworks`. Expect PASS.
- [ ] **Step 5:** Commit `feat(replay): Fireworks replay mode`, then push.

### Task 3: `useReplay` controller and context

**Files:**
- Create: `src/fireworks/useReplay.tsx` and `src/fireworks/useReplay.test.tsx`

**Interfaces:**
- Consumes: Task 1, `getPhase`, `useReducedMotion`, and `useTestParam`.
- Produces:
  - `type ReplayState = 'idle'|'playing'|'message'|'settling'|'done'`.
  - `useReplay(phase: Phase): { state: ReplayState; skip(): void; force(): void; onWindowEnd(): void; onSettled(): void }`.
  - `ReplayContext` plus `useReplayControl(): { force(): void } | null`. `AppView` provides it.

Rules:
1. The initial state is decided on first render. If phase is `happy` or `greeting`, the flag is unset and reduced motion is off, the state is `playing` and `markReplaySeen()` is called. If the flag is set, or reduced motion is on, the state is `done` (message shown, 90%).
2. For any other phase the state is `idle`.
3. On a phase transition `midnight` → `happy`, call `markReplaySeen()` and go to `done` (no replay).
4. `onWindowEnd` moves to `message`, and `onSettled` moves to `done`.
5. For the canvas fallback, `Fireworks` still calls both callbacks (Task 2).
6. A 15 s safety timer from `playing` forces `done`. All timers are cleared on unmount.
7. `force()` works only if `useTestParam()` is true and the phase is `happy` or `greeting`. It restarts at `playing` (re-triggerable). It also honours `replay=1` in the query, at mount, under the same gate.

- [ ] **Step 1: Write the failing tests** with a harness component and fake timers. Each name below is one test:
  - happy + unset flag → `playing`.
  - happy + flag set → `done`.
  - reduced motion → `done` with no flag written.
  - phase `before`/`day`/`family`/`evening`/`countdown`/`final`/`midnight` → `idle`.
  - rerender `midnight` → `happy` → `done` and the flag is set.
  - callbacks drive `playing` → `message` → `done`.
  - the 15 s safety forces `done`.
  - sessionStorage throwing still gives `playing`.
  - `force()` without `?test=NYE2026` is a no-op, and with it re-runs even when the flag is set.
  - `replay=1` is ignored without the test param.
  - unmount mid-playing → no state-update warnings.
- [ ] **Step 2:** Run `pnpm test src/fireworks/useReplay`. Expect FAIL.
- [ ] **Step 3: Implement** with `useReducer` or `useState` plus effects. The flag write is in an effect, not render.
- [ ] **Step 4:** Run the tests. Expect PASS.
- [ ] **Step 5:** Commit `feat(replay): replay controller hook`, then push.

### Task 4: Wiring in App, Stage, HappyView, CSS, skip and hint

**Files:**
- Modify: `src/App.tsx`, `src/components/Stage.tsx`, `src/components/DimOverlay.tsx`, `src/views/HappyView.tsx` (if needed), `src/styles.css`
- Create: `src/components/ReplayHint.tsx`
- Test: extend `src/components/Stage.test.tsx`, `src/App.test.tsx`; create `src/replay.integration.test.tsx`

**Interfaces:**
- Consumes: `useReplay`, `Fireworks` replay props.
- Produces:
  - `Stage({ phase, replay: ReplayState, replayHandlers? })`. The `Stage` props have a default that keeps existing call sites and tests working.
  - `DimOverlay({ active, level?: 'full'|'bg' })` (`bg` means opacity `var(--replay-bg-opacity)`).
  - `ReplayHint({ onSkip })`: `role="status"` visually hidden text "Replaying the fireworks. Press any key to skip." plus a visible "Press any key to skip" hint. Registers `keydown`, `pointerdown` and `click` listeners on `window` while mounted. It calls `onSkip` once and removes the listeners. It never calls `preventDefault`.

Behaviour:
- The `playing` state mounts `DimOverlay active`, `Crowd`, and `Fireworks key="replay" mode="replay" show="midnight"` plus `ReplayHint`.
- `message` and `settling` show `HappyView` (fade-in about 0.6 s via a class) while the canvas tail runs.
- `done` renders no canvas, `data-replay="done"` on the `.stage`, and the dim overlay at the bg level. CSS sets `--replay-bg-opacity: 0.9` and `.fireworks-dim.is-bg { opacity: var(--replay-bg-opacity) }`. In reduced motion, `transition: none`.
- The `HappyView` is not rendered while `playing`. In `AppView`, `overlayFor('happy')` returns null if `replay==='playing'`.
- `Carousel` stays mounted in one place and is never keyed on the replay (AC 6).
- `skip()`: state → `message`, then `done` immediately. Particles are cleared via unmounting the canvas.
- Provide `ReplayContext` in `AppView`.

- [ ] **Step 1: Write the failing tests:**
  - happy, no flag: canvas present, `queryByRole('heading', {name: /Happy New Year/})` is null, and `getByRole('status')` has the skip text.
  - After 7.5 s of fake time the heading shows; after the engine empties and the fade ends, the canvas is gone, `data-replay="done"` is set, and the dim overlay has `is-bg`.
  - The dim overlay never has `is-bg` while the canvas is mounted.
  - The Carousel element is the same node before and after (not remounted), and it still auto-advances (reuse the Carousel test helpers).
  - Skip by `keyboard('a')`, a click and a tap: the heading shows at once, the canvas is gone, the `status` is removed, and the flag is set. A second key press does nothing (the listener is removed).
  - Reload (remount in the same session) → no canvas, heading and `is-bg` immediately.
  - Reduced motion → no canvas, heading and `is-bg`.
  - Phases `before`..`midnight` are unchanged (the existing suites pass).
  - jest-axe: no violations in the `playing`, `message` and `done` states (extend `a11y.test.tsx` style).
  - The css assertion in `styles.test.ts`: contains `--replay-bg-opacity: 0.9`.
- [ ] **Step 2:** Run `pnpm test`. Expect FAIL on the new tests only.
- [ ] **Step 3: Implement** per the behaviour above.
- [ ] **Step 4:** Run `pnpm test && pnpm lint`. Expect all PASS.
- [ ] **Step 5:** Commit `feat(replay): wire replay into stage, skip and a11y`, then push.

### Task 5: Test-mode force control

**Files:**
- Modify: `src/testmode/TestPanel.tsx`, `src/testmode/testmode.test.tsx`

**Interfaces:**
- Consumes: `useReplayControl()` from Task 3.

- [ ] **Step 1: Write the failing tests** (in `testmode.test.tsx`):
  - With `?test=NYE2026`, a simulated `00:10` clock and the flag set, pressing the button "Replay fireworks" starts the replay (canvas mounted), and pressing it again re-triggers.
  - The button is disabled or hidden outside `happy`/`greeting`.
  - `?test=NYE2026&replay=1` starts the replay on load even with the flag set.
  - Without `test=NYE2026`, `replay=1` does nothing and the panel is absent.
  - The replay driven by the simulated clock uses the same script and seed (compare the `stepTo` first-frame offset, or assert `getScript('midnight', MIDNIGHT_SHOW_MS)` identity).
- [ ] **Step 2:** Run `pnpm test src/testmode`. Expect FAIL.
- [ ] **Step 3: Implement** the button, in the panel's presets area, calling `force()`.
- [ ] **Step 4:** Run `pnpm test && pnpm lint && pnpm build`. Expect all PASS.
- [ ] **Step 5:** Commit `feat(replay): test-mode replay control`, then push.

## Self-review notes
- Spec coverage: AC1–2, 4 (Task 2, 4), AC3, 5, 6 (Task 4), AC7–9 (Task 3, 5), AC10 (Task 4), AC11 (Task 3, 4), AC12 (Task 4), AC13 (Task 2, 3), AC14 (Task 2, 3).
- CPU risk (8 steps per frame): the cap is in Task 2. Measuring on real devices is Needs human (no browser here).
