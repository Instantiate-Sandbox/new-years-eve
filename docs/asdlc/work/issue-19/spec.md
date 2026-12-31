# Spec: issue 19, countdown overlap on mobile

## Goal
On phone-sized viewports the hero countdown (`CountdownView`) is centred over the page and covers the background text. Pin the countdown box and its text to the top of the screen at mobile widths so nothing overlaps. Add the line "Stick around for the fireworks" to the countdown.

## Scope
- `src/views/CountdownView.tsx`: add the message line inside `.countdown-scrim`.
- `src/styles.css`: inside the existing `@media (max-width: 600px)` block, align `.countdown` (the `.overlay`) to the top (`justify-content: flex-start`) and keep the scrim compact. Add a `.countdown-cta` style.
- `src/views/countdown.test.tsx`: tests for the copy, and for the mobile top-alignment rule as far as jsdom allows.

## Non-goals
- No change to the desktop or tablet layout (above 600px), or to other views (happy, greeting, final countdown number).
- No change to timing, the clock, or the fireworks.
- No new breakpoint tokens or redesign of the header, banner or footer.

## Decisions (defaults accepted in clarify, qa.md)
- "Mobile" is `max-width: 600px`, the breakpoint already used in styles.css.
- The message shows for the whole hero countdown (23:30 to 23:59), as a line under the timer and above or beside the zone line. It does not show in the final 10-second number view or in other views.
- Copy: "Stick around for the fireworks" (sentence case, as the issue's wording suggests).

## Acceptance criteria
1. Given the hero countdown is showing (23:30:00 to 23:59:59), when it renders at any viewport, then the text "Stick around for the fireworks" is in the countdown section (`data-testid="countdown-hero"`).
2. Given the message is rendered, when read by assistive tech, then it is plain visible text in the scrim, not `aria-hidden`, and the existing once-a-minute live region is unchanged.
3. Given the stylesheet, when the viewport is at most 600px wide, then the `.countdown` overlay is top-aligned (`justify-content: flex-start`) rather than centred. Test: parse `src/styles.css`, find the `@media (max-width: 600px)` block and assert the rule exists. jsdom has no layout, so this checks the rule, not pixels.
4. Given the stylesheet, when the viewport is wider than 600px, then the base `.overlay` centring (`justify-content: center`) is untouched and the top-alignment rule exists only inside the mobile media query. Test: assert the base rule is unchanged and the new rule is not in the base scope.
5. Given the mobile top-aligned countdown, then it must clear the fixed header or ticker area and the top safe-area inset: padding-top uses `env(safe-area-inset-top)` plus the existing spacing token. Test: assert the rule contains it.
6. Given the existing viewport matrix (phone portrait and landscape, tablet, desktop), when the countdown renders, then it is still the first child of `.stage`, has `overlay countdown` classes, and shows three digit groups (existing test stays green).
7. Given the countdown at any time in the hero window, then the zone line "Your time: …" and the digits remain present (no regression).

## UX notes
- Mobile: scrim card sits at the top, full content width with small side margins; label, H:M:S digits, "Stick around for the fireworks", then the zone line. Background text below the card stays readable.
- The digits keep `clamp(3rem, 17vw, 9rem)` sizing, so the card stays short enough on 320px screens.
- Landscape phones (the existing `max-height: 500px` rule) keep their compact padding. Top alignment applies there too if width is at most 600px, which is fine.
- No new loading, empty or error states.

## Data, API, security
None. No data, endpoints, migrations, or new inputs. Copy is a static string.

## Risks and assumptions
- Layout cannot be checked visually in this worker (no browser). A person must check on a real phone viewport (about 375px and 320px wide) that nothing overlaps and the card clears the header. Recorded under "Needs human" at verify.
- Unknown: which element in the background overlaps. If a header or banner is fixed at the top, the card may need a top offset variable. The implementer checks the existing fixed elements' z-index and height (the banner is at the bottom on mobile, so the top should be mostly free).
- Assumes the issue's "background text" is page content behind the scrim, not another overlay.

## Repos and order
Single repo: Instantiate-Sandbox/new-years-eve. Order: (1) copy and test, (2) mobile CSS and CSS-rule tests, (3) verify run of lint, typecheck, test and build per `.asdlc/repo.yaml`.
