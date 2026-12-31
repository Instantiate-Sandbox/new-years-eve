# Replay mode visibility Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (strategy: inline). Steps use checkbox syntax.

**Goal:** In post-show replay (`done`), lower the dim to 0.35 and lift the whole carousel above the dim layer, leaving live show and normal states unchanged.

**Architecture:** CSS-only fix. The existing `.stage[data-replay='done']` attribute (set in `src/components/Stage.tsx`, `done` is exactly when `DimOverlay` gets `is-bg`) is the hook; no TS change. `.carousel` is `position:absolute` so a `z-index` on it creates a stacking context holding its controls (controls' own z 4 stays inside it).

**Tech Stack:** React, Vite, vitest + Testing Library (jsdom), jest-axe, pnpm.

**Spec:** docs/asdlc/work/issue-26/spec.md

## Global Constraints
- `--replay-bg-opacity` = `0.35` (was 0.9).
- Carousel z-index during replay `done`: `3` (above dim z 2, below fireworks canvas z 4, hint pill z 6).
- Live (`is-active`, opacity 1) dim and z-order unchanged; replay hint, ticker, plug, footer, banner CSS unchanged.
- No new animation, colours or tokens. Use existing tokens only.
- Commands: `pnpm lint`, `pnpm test`, `pnpm build`.

## Review Focus
- `data-replay="playing"|"message"|"settling"|"idle"` must NOT lift the carousel (only `done`); tested in Task 1.
- Controls not under `pointer-events:none` ancestors and still advance a slide in `done`; tested in Task 1.
- Reduced motion: rules are not inside a motion-gated block and add no transition; tested in Task 1.
- Card text contrast >= 4.5:1 from tokens (dark and light themes); tested in Task 1.

---

### Task 1: Replay-done carousel lift and lighter dim

**Files:**
- Modify: `src/styles.css:117-119` ("Fireworks replay on visit" block)
- Test: `src/styles.test.ts` (CSS rules, contrast), `src/replay.integration.test.tsx` (DOM hook, click-through)

**Interfaces:**
- Consumes: `Stage` renders `data-replay={replay}`; `DimOverlay` renders `is-bg` iff replay `done`; test helpers `rule`, `ratio`, `token` in styles.test.ts.
- Produces: CSS rule `.stage[data-replay='done'] .carousel { z-index: 3; }`.

- [ ] **Step 1: Write failing tests**
  - `styles.test.ts` `describe('replay visibility (issue 26)')`:
    - `--replay-bg-opacity` is `0.35`: `expect(css).toMatch(/--replay-bg-opacity:\s*0\.35\s*;/)`; `rule('.fireworks-dim.is-bg')` matches `opacity:\s*var\(--replay-bg-opacity\)`; `rule('.fireworks-dim.is-active')` still `opacity:\s*1`.
    - `rule(".stage[data-replay='done'] .carousel")` matches `z-index:\s*3` and the number is `>2` and `<4` (parse int; compare to dim z-index 2 from `rule('.fireworks-dim')` and canvas z 4 from `rule('.fireworks-canvas, .show-fallback')`).
    - no selector with `data-replay` other than `'done'` sets z-index on `.carousel` (`css` has no `/data-replay='(playing|message|settling|idle)'\]\s*\.carousel/`).
    - the rule is not inside `prefers-reduced-motion` / `data-reduced-motion` and has no `transition`/`animation` (AC8).
    - contrast: `ratio(token('--ink'), token('--surface-raised')) >= 4.5` for the dark tokens (first occurrence in brand.css); for the light theme compare the second-occurrence values (`#0e1b38` on `#ffffff`) if `token` only returns the first, read them via a regex over the light block.
  - `replay.integration.test.tsx`: in the `done` case assert `.stage` has `data-replay="done"` and the carousel is inside it with no ancestor styled `pointer-events:none` (inline style check), clicking the "next" button advances the active panel; in the `playing` case `data-replay="playing"` (hook absent, so lift rule can't match). Follow the existing render/timer helpers in that file.
- [ ] **Step 2: Run** `pnpm test src/styles.test.ts src/replay.integration.test.tsx` — Expected: the opacity and z-index tests FAIL.
- [ ] **Step 3: Edit `src/styles.css`**: set `:root { --replay-bg-opacity: 0.35; }` and add `.stage[data-replay='done'] .carousel { z-index: 3; }` with a comment: lifted above dim (z2), below fireworks canvas (z4) and hint (z6); controls (z4) stay inside this stacking context.
- [ ] **Step 4: Run** `pnpm lint && pnpm test && pnpm build` — Expected: all PASS (includes jest-axe in `src/replay.integration.test.tsx`, `src/a11y.test.tsx`).
- [ ] **Step 5: Record and commit.** In progress.md note: the lifted carousel has an opaque full-screen `--surface` background, so the 0.35 dim is no longer visible over it (kept per spec; needs a real-browser visual check, no browser here). Then:
```bash
git add src docs/asdlc/work/issue-26
git commit -m "fix(replay): lighten replay dim and lift carousel above it"
```
