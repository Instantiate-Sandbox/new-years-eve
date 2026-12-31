# Countdown mobile top-pin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (strategy: inline) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax.

**Goal:** On viewports at most 600px wide, pin the hero countdown card to the top so it no longer covers background text, and add the line "Stick around for the fireworks".

**Architecture:** Add one `<p>` to `CountdownView`. Override `.countdown` alignment only inside the existing `@media (max-width: 600px)` block in `src/styles.css`. CSS is checked by parsing the stylesheet in vitest, since jsdom has no layout.

**Tech Stack:** React, Vite, TypeScript, vitest and Testing Library. `src/styles.test.ts` already reads `styles.css` with `fs`; follow that pattern.

**Spec:** docs/asdlc/work/issue-19/spec.md

## Global Constraints
- Copy is exactly `Stick around for the fireworks`.
- Mobile means `@media (max-width: 600px)`, the breakpoint already in styles.css. No new breakpoint.
- Base `.overlay` rule (`justify-content: center`) stays unchanged. The desktop, tablet and non-countdown views are unchanged.
- The message is not `aria-hidden`. The `role="status"` live region stays unchanged (once a minute).
- No hex colours (brand.test enforces it). Use existing tokens.
- Commands from `.asdlc/repo.yaml`: `pnpm lint`, `pnpm test`, `pnpm build`.

## Review Focus
- 320px-wide phone: the card must not overflow horizontally. Test: the mobile `.countdown-scrim` rule keeps `max-width: 100%`, and the existing `.countdown-hms` clamp stays.
- Fixed `.ticker` is at top (z-index 5, below the overlay at 6): the card must clear it, or the card covers the ticker. Test: padding-top on the mobile `.countdown` rule includes `env(safe-area-inset-top)` and the ticker height token.
- Landscape phone (`max-height: 500px`): the compact scrim padding rule must still apply. Test: the existing max-height block is unchanged and no mobile rule overrides it with `!important`.
- Final 10 seconds and other views (`CountdownNumber`, happy, greeting) must not gain the message. Test: the message is absent at 23:59:55 and 00:00:05.
- The mobile top-align rule must not leak to `.overlay.happy` or `.greeting`. Test: the selector in the media block is `.countdown` only.

---

### Task 1: Message line in the hero countdown

**Files:**
- Modify: `src/views/CountdownView.tsx` (inside `.countdown-scrim`, after `.countdown-hms`, before `.countdown-zone`)
- Modify: `src/styles.css` (add `.countdown-cta` next to `.countdown-zone`, around line 79)
- Test: `src/views/countdown.test.tsx`

**Interfaces:**
- Produces: `<p className="countdown-cta" data-testid="countdown-cta">Stick around for the fireworks</p>`.

- [ ] **Step 1: Write failing tests** in a new `describe('hero countdown message (issue 19)')` block using the file's existing `at`, `render(<App />)` and fake-timer setup:
  - `it.each([[23,30,0],[23,45,0],[23,58,59]])` renders at that time, asserts `screen.getByTestId('countdown-hero')` contains text `Stick around for the fireworks` (via `within(...).getByText`), and that `getByTestId('countdown-cta')` has no `aria-hidden` attribute and no ancestor `[aria-hidden="true"]` (`closest('[aria-hidden="true"]')` is null).
  - the zone line `getByTestId('countdown-zone')` still contains `Your time:`, and `.countdown-digits` count is 3.
  - the live region `[role="status"]` text equals `30 minutes until midnight` at 23:30:00 (unchanged).
  - `it.each` at 23:59:55 and 00:00:05: `screen.queryByText('Stick around for the fireworks')` is null.
- [ ] **Step 2: Run** `pnpm test src/views/countdown.test.tsx`. Expected: the new tests FAIL (text not found).
- [ ] **Step 3: Add the `<p>`** in `CountdownView.tsx` as in Interfaces. Add `.countdown-cta { margin: var(--space-3) 0 0; font-size: var(--text-small); line-height: var(--lh-small); font-weight: 700; color: var(--ink); }` in styles.css.
- [ ] **Step 4: Run** the same command. Expected: PASS, including the existing viewport matrix.
- [ ] **Step 5: Commit** `git commit -m "feat: add fireworks message to hero countdown"` (touching the three files), then push.

### Task 2: Mobile top-pinned countdown CSS

**Files:**
- Modify: `src/styles.css`, inside the existing `@media (max-width: 600px)` block (line ~98). Add `--ticker-h: 2.75rem;` to the `:root` rule there, and next to `.countdown-scrim { padding: var(--space-4); }` add `.countdown { justify-content: flex-start; padding-top: calc(var(--ticker-h) + var(--space-3) + env(safe-area-inset-top)); }` and extend the scrim rule with `width: 100%; max-width: 100%;`.
- Test: `src/styles.test.ts`

**Interfaces:**
- Consumes: the `css` string already read at the top of `styles.test.ts`.
- Produces: helper `mobileBlock(css: string): string` in the test file. It returns the body of the `@media (max-width: 600px) {` block by brace matching.

- [ ] **Step 1: Write failing tests** in `styles.test.ts`, `describe('countdown mobile layout (issue 19)')`:
  - `mobileBlock` contains a `.countdown {` rule whose body matches `/justify-content:\s*flex-start/`. (AC 3)
  - The same rule's `padding-top` contains `env(safe-area-inset-top)` and `var(--ticker-h)`. (AC 5)
  - The css with the mobile block removed has no `.countdown {` rule containing `flex-start`, and still matches `/\.overlay\s*\{[^}]*justify-content:\s*center/`. (AC 4)
  - The mobile block selector list for the new rule is exactly `.countdown` (regex `^\s*\.countdown\s*\{` on a line), not `.overlay`, so happy and greeting are unaffected.
  - The mobile `.countdown-scrim` rule contains `max-width: 100%`.
  - The `max-height: 500px` media block still contains `.countdown-scrim { padding: var(--space-3) var(--space-6); }`.
- [ ] **Step 2: Run** `pnpm test src/styles.test.ts`. Expected: the new tests FAIL.
- [ ] **Step 3: Make the CSS edit** described under Files. Add no `!important`. The `.ticker` height is about 2.75rem (padding `--space-2` twice plus one line); if its real height differs, set `--ticker-h` to match. Check the `.ticker` rule at styles.css:59.
- [ ] **Step 4: Run** `pnpm test`. Expected: all tests PASS (this includes brand.test with no hex).
- [ ] **Step 5: Commit** `git commit -m "fix: pin countdown to top on mobile"` and push.

### Task 3: Verify

**Files:**
- Create: `docs/asdlc/work/issue-19/verify.md`

- [ ] **Step 1: Run** `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm test`, `pnpm build`. Expected: all exit 0.
- [ ] **Step 2: Write `verify.md`** with each command's result and a map of AC 1 to 7 to tests. Under "Needs human", add: check at 375px and 320px on a real phone, and in landscape, that nothing overlaps and the card clears the top ticker. No browser is available here.
- [ ] **Step 3: Commit** `git commit -m "docs: verify issue 19"` and push.

## Self-review
- Spec coverage: AC 1, 2, 7 are in Task 1. AC 3, 4, 5 are in Task 2. AC 6 is covered by the existing matrix, which Tasks 1 and 2 run. The verify step is Task 3.
- The `--ticker-h` token is defined and used only in Task 2.
