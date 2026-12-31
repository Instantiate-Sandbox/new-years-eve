# Spec: issue 26 · Replay mode visibility changes

Type: bug · Repo: Instantiate-Sandbox/new-years-eve (home) · Related: REQ-23, PR #24

## Goal
In the post-show fireworks replay state (`.fireworks-dim.is-bg`), the page is dimmed too heavily
(`--replay-bg-opacity: 0.9`) and the dim layer (z-index 2) sits above the carousel, so the background,
the event/memory text and the controls all look dimmed. Make the background and card text clearly legible
(WCAG 2.2 AA) and put the carousel, with its controls, in front of the dim layer, while the live show and
normal appearance stay unchanged.

## Scope
- Lower `--replay-bg-opacity` from 0.9 to 0.35 (Q1.1).
- During replay only, lift the whole carousel (cards and controls) above the dim layer and below the
  fireworks canvas (z 4), so shells still draw over it (Q1.2, Q1.3).
- Replay-only CSS (src/styles.css, "Fireworks replay on visit" block) plus a hook the CSS can target,
  e.g. a class or attribute on `.stage`/`.carousel` that is set only while the dim has `is-bg`.
  `.stage[data-replay]` already exists: reuse it if it fits (`done` state), otherwise add a minimal class.
- Component tests (jsdom) for the replay-mode state and styling hooks.

## Non-goals
- Live show dim (`is-active`, opacity 1) and its z-order: unchanged (Q1.5).
- Replay hint pill (z 6), ticker, countdown, footer, banner: unchanged (Q1.4).
- Fireworks engine, replay timing/session memory, copy, new colours or tokens beyond the opacity value.

## Acceptance criteria
1. Given replay mode is showing the post-replay background (dim has `is-bg`), when the stylesheet is read,
   then `--replay-bg-opacity` resolves to 0.35 and the `is-bg` dim uses it.
2. Given replay mode (`is-bg`), when the carousel renders, then the carousel carries the replay hook
   (class/attribute) that raises its stacking above the dim layer (z-index greater than 2 and less than the
   fireworks canvas z 4).
3. Given replay mode, when the page is viewed, then the card text uses its own opaque card background and
   ink colour, with contrast at least 4.5:1 for body text (3:1 for large text), checked from the design
   tokens in a test.
4. Given replay mode, when the carousel controls (prev, next, dots, pause) render, then they sit inside the
   lifted carousel (not dimmed by the dim layer), remain clickable (a click on next advances the slide), and
   are not under `pointer-events: none` ancestors.
5. Given the live show (`is-active`) or the pre-show/normal state, when rendered, then the carousel does not
   carry the replay hook, the dim opacity is 1 for `is-active`, and the z-order is as before.
6. Given replay is `playing` (particles live, dim not `is-bg`), when rendered, then the carousel has no
   replay hook and the existing behaviour from REQ-23 tests still holds.
7. Given the replay hint pill, ticker and footer, when replay is `done`, then their classes, z-index and
   styles are unchanged.
8. Given `prefers-reduced-motion`/`data-reduced-motion="true"`, when replay is shown, then the lift and
   opacity still apply and no new animation is added.
9. Given the jest-axe checks in src/replay.integration.test.tsx and src/a11y.test.tsx, when run after the
   change, then they still pass.

## UX notes
- Replay `done` state: a light 0.35 dim over the background, the carousel (card, text, controls) crisp and
  in front, fireworks canvas still drawn over everything at z 4, hint pill above at z 6.
- No new screens, loading or error states. Focus ring on controls unchanged.
- Brand: the app's own existing tokens only.

## Data and API changes
None. CSS and a small class/attribute hook only; no models, endpoints or migrations.

## Security and privacy impact
None. No new data, storage or network use.

## Risks and open assumptions
- The carousel has an opaque full-screen `background: var(--surface)`. Lifting it above the dim means the
  dim no longer visibly tints the carousel; the 0.35 dim then only affects layers beneath z 2 (crowd is z 3,
  so verify stacking). The implementer must check what the user sees: "background" legibility is the goal.
  If the lifted carousel fully hides the dim and the intended dimmed backdrop, keep the carousel lift and
  record the observation in progress.md rather than re-opening the opacity decision.
- Stacking: carousel z must stay below the fireworks canvas (z 4) and `.crowd` (z 3) must still render as
  before; choose a z value (e.g. 3) and DOM order accordingly, and assert it in a test or CSS comment.
- jsdom does not apply external stylesheet cascade reliably: tests assert the hook class/attribute and
  parse styles.css text for the rules (or import the CSS via the test setup), and no browser run is
  possible here. A visual check in a real browser is a human follow-up (see Needs human, if any).
- Assumption: Q1.1 value 0.35 gives enough contrast because the card has its own background.

## Repos touched and order of work
Only Instantiate-Sandbox/new-years-eve:
1. Failing tests for AC 1 to 6 (TDD).
2. Replay hook on Stage/carousel (TS) and CSS rules in src/styles.css.
3. Run `pnpm lint`, `pnpm test`, `pnpm build` (commands from .asdlc/repo.yaml).
