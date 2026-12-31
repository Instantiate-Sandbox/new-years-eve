# Fireworks focus, Happy 2027 banner, audio fix or removal: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (brief says strategy inline). Steps use checkbox (`- [ ]`) syntax.

**Goal:** Dim the page behind fireworks, show a "Happy 2027 from Instantiate" banner outside fireworks phases, and fix or remove the broken sound feature.

**Architecture:** Two small presentational components (`DimOverlay`, `Banner`) rendered from `AppView` in `src/App.tsx`, driven by `getPhase(useNow())`. Pure CSS handles z-order, fade, reduced motion and mobile layout reservation (`--banner-h`). Audio gets one time-boxed diagnosis, then fix (only with a failing repro test and <~30 changed non-test lines) or full removal.

**Tech Stack:** Vite, React, TypeScript, Vitest + Testing Library (jsdom), jest-axe, pnpm.

**Spec:** docs/asdlc/work/issue-10/spec.md

## Global Constraints
- Home repo only; no backend, no new network/storage. Test-mode URL `?test=NYE2026`, show scripts, timeline phases, carousel content unchanged.
- Fireworks mode = phase `family` or `midnight` (`getPhase` in `src/timeline.ts`).
- Banner text exactly `Happy 2027 from Instantiate`; non-interactive, no tabindex, `pointer-events: none`, not dismissible.
- Dim overlay: class `.fireworks-dim`, `aria-hidden`, `pointer-events: none`, background `rgb(0 0 0 / 0.85)`, `transition: opacity 1s`, `none` under `html[data-reduced-motion="true"]`; z-index below `.fireworks-canvas` (z 3), above carousel; footer stays z 7.
- Banner colours only from `src/brand.css` tokens (`--surface-raised`, `--ink`, `--border`, `--radius-pill`, `--text-small`), contrast >= 4.5:1.
- Desktop/tablet: `position: fixed; right: var(--space-4); bottom: calc(var(--footer-h) + var(--space-4) + env(safe-area-inset-bottom))`. Mobile (`max-width: 600px`): centred strip at bottom with `env(safe-area-inset-bottom)` padding; `--banner-h` token reserves space for carousel controls/card.
- Conventional Commits; `wip:` checkpoint commits pushed to `asdlc/issue-10` after each task. Commands: `pnpm lint`, `pnpm test`, `pnpm build`.

## Review Focus
- Banner while test-mode clock moves between phases (appears/disappears/returns after show): covered in Task 3 test.
- Mobile banner overlapping carousel controls/plug bar/countdown: CSS assertions in Task 3 plus manual checklist (Task 4).
- Reduced motion toggled after mount: overlay transition `none` (Task 2 CSS test).
- Dim overlay fading out after show ends must not block clicks: `pointer-events: none` always (Task 2 test).
- Removed audio leaving stale imports/CSS/test references (e.g. `timeline.zones.test.ts` file list, `Fireworks.devices.test.tsx` mock, `Credits.tsx`): Task 1 removal path verifies via lint/build/grep.

---

### Task 1: Audio diagnosis, then fix or remove
**Files:** read `src/audio/AudioProvider.tsx`, `src/components/SoundButton.tsx`, `src/fireworks/sound.ts`; Test: `src/audio/sound.flow.test.tsx` (existing).
**Interfaces:** Produces: either a fixed audio module (fix path) or no audio modules (removal path). Later tasks must not import audio; `AppView` has no `SoundButton`/`MiniPlayer`/`AudioProvider` after removal.

- [ ] **Step 1: Diagnose (time-boxed, one pass).** Check (a) AudioContext created/resumed synchronously in the tap handler `enable()`, (b) test-mode path: `canSound` (0 < rate <= `MAX_SOUND_RATE`), ctx only on opt-in, effect requires `ctxState === 'running'`, (c) muted/gain and `<audio muted={muted || !canSound}>`. Write the finding (cause + estimated diff size) to `progress.md` under "Audio diagnosis".
- [ ] **Step 2: Decide.** Fix only if the cause is <~30 changed non-test lines AND step 3 yields a failing test. Otherwise removal (default expectation).
- [ ] **Step 3 (fix path):** add a regression test in `src/audio/sound.flow.test.tsx` named for the cause; run `pnpm test src/audio` and confirm FAIL; apply minimal fix; confirm PASS. Skip to step 7.
- [ ] **Step 4 (removal path):** delete `src/audio/`, `src/fireworks/sound.ts`, `src/fireworks/sound.test.tsx`, `src/components/SoundButton.tsx`, `src/components/MiniPlayer.tsx`, `src/content/tracks.ts`; remove `AudioProvider` wrapper and `SoundButton`/`MiniPlayer` from `src/App.tsx`.
- [ ] **Step 5:** fix dependents: `src/components/Credits.tsx` (remove, plus its use, if only for tracks), delete the "keeps the SoundButton during a show" test in `src/components/Stage.test.tsx`, drop the `AudioProvider` mock in `src/fireworks/Fireworks.devices.test.tsx`, remove `audio/schedule.ts`/`audio/music.ts` from the file list in `src/timeline.zones.test.ts`, delete `.sound-*`/`.mini-player` rules and their mobile override in `src/styles.css` and any `styles.test.ts` assertions on them, delete other tests that referenced sound/audio.
- [ ] **Step 6:** update docs: README (remove "Sound"/"Music" sections and sound mentions in the test-mode paragraph), CREDITS.md (drop track instructions; keep accurate), `nye.sound` no longer referenced. Add a test in `src/App.test.tsx`: renders in a phase and in test mode with no `button` named /sound/i, no `audio` element, `AudioContext` undefined-use (`expect(document.querySelector('audio')).toBeNull()`).
- [ ] **Step 7: Verify.** `grep -rniE "audio|sound|AudioContext" src` shows no stray refs (removal path); `pnpm lint && pnpm test && pnpm build` pass.
- [ ] **Step 8: Commit** `git commit -m "fix: remove broken sound feature"` (or `fix: <cause>`), record outcome in progress.md, checkpoint and push.

### Task 2: Dim overlay (A1-A4)
**Files:** Create `src/components/DimOverlay.tsx`, `src/components/DimOverlay.test.tsx`; Modify `src/App.tsx`, `src/styles.css`, `src/styles.test.ts`.
**Interfaces:** Produces `export function DimOverlay({ active }: { active: boolean }): JSX.Element` rendering `<div className={'fireworks-dim' + (active ? ' is-active' : '')} aria-hidden="true" />` always mounted (so opacity can fade out). `AppView` passes `active = phase === 'family' || phase === 'midnight'`.

- [ ] **Step 1: Failing tests.** `DimOverlay.test.tsx`: `active` renders `.fireworks-dim.is-active` with `aria-hidden="true"`; inactive has no `is-active`. In `App.test.tsx` (or the test-mode harness it uses): for phases `family`, `midnight` `.fireworks-dim.is-active` exists; for `countdown`, `final`, `happy`, `greeting`, default it does not. `styles.test.ts` (reads `styles.css` text): `.fireworks-dim` has `pointer-events: none`, `background: rgb(0 0 0 / 0.85)`, `opacity: 0`, `transition: opacity 1s`, z-index < 3 and > carousel (use 2); `.fireworks-dim.is-active` has `opacity: 1`; `html[data-reduced-motion="true"] .fireworks-dim` has `transition: none`. Footer z-index stays 7.
- [ ] **Step 2:** run `pnpm test DimOverlay styles App`; expect FAIL.
- [ ] **Step 3:** implement component, render it in `AppView` before `<Stage>`'s fireworks stacking issue is checked: `.fireworks-dim` is `position: fixed; inset: 0; z-index: 2` (above carousel/default z, below canvas z 3, ticker/plug 5, overlay 6, footer 7). Add CSS rules per Global Constraints.
- [ ] **Step 4:** `pnpm test` passes; add a contrast test (footer text `--ink` on `--navy`, >= 4.5) in `brand.test.tsx` style if not already present.
- [ ] **Step 5:** commit `feat: dim background during fireworks`; checkpoint, push.

### Task 3: Happy 2027 banner (A7-A13)
**Files:** Create `src/components/Banner.tsx`, `src/components/Banner.test.tsx`; Modify `src/App.tsx`, `src/styles.css`, `src/styles.test.ts`, `src/brand.test.tsx` (or new contrast test in Banner test).
**Interfaces:** Produces `export function Banner(): JSX.Element` rendering `<p className="banner" role="note">Happy 2027 from Instantiate</p>`. `AppView` renders it only when phase is not `family`/`midnight`. CSS token `--banner-h` (e.g. `2.5rem`, defined at `:root` inside the mobile media query and used by raising offsets).

- [ ] **Step 1: Failing tests.** Banner test: text exact, `role="note"`, no `button`/`a`, no `tabindex`. App-level: banner present for `before`/`day`/`evening`/`countdown`/`final`/`happy`/`greeting` and absent for `family`/`midnight`. Test mode (`?test=NYE2026` via existing testmode test helpers): advance simulated clock from a non-fireworks phase into `family` (banner gone), and past show end (banner back). `styles.test.ts`: `.banner` has `pointer-events: none`, `position: fixed`, `right: var(--space-4)`, `bottom: calc(var(--footer-h) + var(--space-4) + env(safe-area-inset-bottom))`, uses only `var(--surface-raised)`, `var(--ink)`, `var(--border)`, `var(--radius-pill)`, `var(--text-small)`; in the `@media (max-width: 600px)` block `.banner` is `left: 0; right: 0; text-align: center` with `padding-bottom: env(safe-area-inset-bottom)`, `--banner-h` is defined, and `.carousel-controls` bottom and `.carousel-card` bottom both include `var(--banner-h)`. Contrast test: compute ratio of `--ink` on `--surface-raised` from `brand.css` as `brand.test.tsx` does, expect >= 4.5.
- [ ] **Step 2:** run tests; expect FAIL.
- [ ] **Step 3:** implement. Banner z-index 5 (below overlay 6 and footer 7, no overlap with sticky `.plug` since it sits above `bottom: footer-h + space-4`; on mobile `.plug` bottom offset is also accounted for by `--banner-h` via `--bar-h`). Mobile: raise `.carousel-controls`/`.carousel-card` bottoms by `var(--banner-h)`; ensure the banner strip sits above the plug bar and below nothing fixed (document the stacking order in a CSS comment).
- [ ] **Step 4:** `pnpm test` passes.
- [ ] **Step 5:** commit `feat: add Happy 2027 banner`; checkpoint, push.

### Task 4: a11y, docs, verify handoff
**Files:** Modify `src/a11y.test.tsx`, `README.md`, `docs/asdlc/work/issue-10/verify.md` (verify phase writes the final one; here only draft the manual checklist into progress.md).

- [ ] **Step 1: Test.** In `a11y.test.tsx` add axe run in a non-fireworks phase (banner present) expecting no violations; also axe in a fireworks phase with dim overlay.
- [ ] **Step 2:** run `pnpm test src/a11y`; fix any violation.
- [ ] **Step 3:** README: describe banner and dimming in the relevant section, keeping test-mode text accurate.
- [ ] **Step 4:** write the manual check list in progress.md: mobile (<=600px) banner vs countdown, carousel controls, plug bar, footer, safe-area; tablet bottom-right placement; dim fade 1s and instant with reduced motion; (if audio fixed) audible sound on a real device. Add under "Needs human": real-browser check on mobile/tablet.
- [ ] **Step 5:** `pnpm lint && pnpm test && pnpm build`; commit `docs: banner and dimming notes`; checkpoint, push.
