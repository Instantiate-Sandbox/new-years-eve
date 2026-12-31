# Spec: issue 10 · Fireworks focus, Happy 2027 banner, audio fix or removal
REQ-10 (builds on REQ-5, REQ-7). Home repo only: Instantiate-Sandbox/new-years-eve (Vite + React + TS, Vitest).

## Goal
Make the fireworks the clear focus of the page by darkening the background while a show runs, add a small
"Happy 2027 from Instantiate" banner whenever fireworks are not running, and resolve the broken sound:
fix it if the cause is small, otherwise remove the sound feature (audio code, toggle, tests) entirely.

## Scope
1. Dim overlay behind the fireworks canvas during `family` and `midnight` phases.
2. Banner shown in every phase except `family`/`midnight`, including test mode.
3. Audio: one short, time-boxed diagnosis, then fix or remove (decision rule below).

## Non-goals
- No change to show scripts, timeline phases, carousel content or test-mode URL (`?test=NYE2026`).
- No new audio features; no dismiss control for the banner; no backend.

## Audio decision rule (Q1.1)
Diagnose in one pass, checking: (a) AudioContext created/resumed inside the user tap (`enable()` in
`src/audio/AudioProvider.tsx`), (b) the test-mode path (`canSound`: rate 0 < rate <= `MAX_SOUND_RATE`; ctx is only
created on opt-in, and the effect needs `ctxState === 'running'`), (c) muted/gain state and the `<audio>` element
`muted={muted || !canSound}`. Outcome:
- **Fix** only if the cause is a small change (roughly under 30 changed lines in non-test code) AND a failing unit
  test reproduces it before the fix. Real audio cannot be heard in this worker (no browser), so a fix that cannot
  be demonstrated by a test does not count as "easy".
- **Otherwise remove**: delete `src/audio/`, `src/fireworks/sound.ts` (+ tests), `SoundButton`, `MiniPlayer`,
  `src/content/tracks.ts`, the `AudioProvider` wrapper in `App.tsx`, related CSS (`.sound-*`, `.mini-player`),
  `nye.sound` storage use, and any track assets and credits entries only used by audio (keep CREDITS.md accurate).
- The chosen outcome and the diagnosis finding are recorded in `progress.md`. Acceptance criteria A5/A6 apply
  according to the outcome; the other criteria apply in both cases.

## Acceptance criteria
Phase names follow `getPhase` in `src/timeline.ts`; "fireworks mode" = phase `family` or `midnight`.

### Dimming (Q1.2)
1. Given the phase is `family` or `midnight`, when the app renders, then a dim overlay element (`.fireworks-dim`,
   `aria-hidden`, `pointer-events: none`) is present, painted above page content and below the fireworks canvas
   (z-index lower than `.fireworks-canvas`), with background about `rgb(0 0 0 / 0.85)`.
2. Given the dim overlay is shown or hidden, when not reduced motion, then it fades in/out via an opacity transition
   of about 1s (CSS `transition: opacity 1s`); when reduced motion is on (`data-reduced-motion="true"`), the
   transition is `none` (instant).
3. Given the phase is any other (`countdown`, `final`, `happy`, `greeting`, default), when the app renders, then no
   dim overlay is visible (not in the accessibility tree and `opacity: 0` or unmounted after fade out).
4. Given the dim overlay is active, then text overlays that stay visible in fireworks mode (footer, any
   controls) keep contrast of at least 4.5:1 (footer sits above the overlay, as today z-index 7).

### Audio (Q1.1)
5. (Fix outcome) Given a regression test reproducing the diagnosed cause, when it runs, then it fails on the old
   code and passes on the fix; sound toggle still behaves per REQ-7.
6. (Removal outcome) Given the app renders in any phase and in test mode, then no sound toggle, mini player,
   `AudioContext` use or `<audio>` element exists, and no `src` file imports the removed modules (typecheck and
   build pass, no orphaned CSS/tests/assets).

### Banner (Q1.3–Q1.6)
7. Given the phase is not `family`/`midnight` (before midnight, countdown, final, happy, greeting, after the show),
   when the app renders, then an element with the exact text "Happy 2027 from Instantiate" is visible
   (role `note` or plain text in a `<p>`, not a button or link, no tabindex).
8. Given the phase is `family` or `midnight`, then the banner is not in the DOM.
9. Given test mode (`?test=NYE2026`) with the simulated clock in a non-fireworks phase, then the banner shows; when
   the clock moves into a fireworks phase it disappears, and returns when the show ends.
10. Given the banner is shown, then it is non-dismissible: it has no interactive children and does not intercept
    pointer events (`pointer-events: none`).
11. Given the banner is shown, then its text/background colours use existing brand tokens from `src/brand.css`
    and achieve contrast >= 4.5:1 (asserted by computing from the tokens in a test, as `brand.test.tsx` does).
12. Given a desktop or tablet viewport (min-width above the mobile breakpoint), then the banner is fixed at the
    bottom-right, above the footer (`bottom: calc(var(--footer-h) + var(--space-4) + env(safe-area-inset-bottom))`),
    `right: var(--space-4)`.
13. Given a mobile viewport (max-width ~600px), then the banner is a centred strip at the bottom with
    `env(safe-area-inset-bottom)` padding, and does not overlap the countdown, the story carousel controls
    (`.carousel-controls`, bottom = `--bar-h + --space-3`), the plug bar, or other fixed controls: the layout reserves
    space (e.g. carousel controls and card offsets raised by the banner height token `--banner-h` on mobile) so
    boxes do not intersect. Verified by CSS assertions in `styles.test.ts` (jsdom has no layout) plus a documented
    manual check list in verify.md.
14. Given the banner exists, then axe (`src/a11y.test.tsx`) reports no violations in a non-fireworks phase.

## UX notes
- Palette: Instantiate brand (`brand.css`): pill/card with `--surface-raised` background, `--ink` text, 1px
  `--border`, `--radius-pill`, small type (`--text-small`). No animation on the banner itself.
- Dim overlay sits between the page background/carousel and the canvas; the fireworks engine and canvas are unchanged
  other than z-order ensured by CSS (canvas `z-index: 3`; dim overlay z-index 2 or placed so it is below it; the
  carousel is `position: absolute` at default z so the overlay covers it).
- States: no loading or error states. Fireworks canvas fallback (`.show-fallback`) still works over the dimmed bg.
- Reduced motion: instant dim, no fade. WCAG 2.2 AA: banner is not the only carrier of information, not focusable.
- Tablet = same as desktop layout; mobile breakpoint follows existing media queries in `styles.css`.

## Data and API changes
None (no models, endpoints, migrations). If audio removed: `localStorage` key `nye.sound` is no longer read or
written (stale values are harmless).

## Security and privacy impact
None. No new network calls, storage or third-party content. Removal reduces surface (no audio assets).

## Risks and open assumptions
- "Easy fix" is subjective; the rule above (reproducing test + small diff) is the assumption. Default expectation:
  removal is likely, since #8 already attempted a sound fix and it is still reported broken, and audio output can't
  be verified in this environment. A person can override via feedback.md.
- jsdom cannot verify overlap or visual darkness; layout criteria are verified through CSS-rule assertions and a
  manual device checklist in verify.md (flag under "Needs human" at verify: real-browser check on mobile/tablet).
- Overlay at 85% may hide the carousel if the show runs during carousel phases; intended per Q1.2.
- Removing audio changes existing tests (REQ-7); those tests are deleted, not weakened elsewhere.

## Repos touched and order of work
Single repo (home). Order: (1) audio diagnosis and fix/remove (shrinks surface first); (2) dim overlay + CSS;
(3) banner component + CSS + layout reservations; (4) tests/a11y, README/CREDITS/`repo.yaml` updates if needed.
Each step is TDD per acceptance criterion.
