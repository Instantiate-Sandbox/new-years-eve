# Layout and verification gotchas

- The fixed top `.ticker` (z 5) overlaps anything pinned to the top on mobile; the countdown card clears it via the `--ticker-h` CSS variable (`2.75rem`, an estimate).
  Why: issue 19 overlap fix; the real ticker height was never measured because no browser is available.
  How to apply: when changing the ticker or top-pinned UI, update `--ticker-h` and have a person check at 375px, 320px and landscape on a real phone.

- Layout is covered by string/CSS assertions in `styles.test.ts` and component tests in `countdown.test.tsx` (jsdom, no real layout).
  Why: workers have no browser, so overlaps can't be seen in CI.
  How to apply: add the CSS assertion test for each layout AC, and list the real-device check under "Needs human" in verify.md.

- Delivery: no release PR or tags; merging to main runs CI and then a GitHub Pages deploy. coverage.min is 0.
  Why: saves hunting for a release step in the release phase.
  How to apply: release phase = confirm main CI and the Pages deploy succeeded.
