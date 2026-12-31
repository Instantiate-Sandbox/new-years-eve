## Context
- Issue #19: on mobile widths the countdown box/text overlaps the background text; move it to the top. Add "stick around for the fireworks" copy.
- Countdown lives in src/views/CountdownView.tsx, styled in src/styles.css; tests are jsdom (src/views/countdown.test.tsx).
- Layout can't be visually verified here; needs a human check on a phone viewport.

## Round 1 · 2026-12-31
Q1.1 [nice-to-know] Should "stick around for the fireworks" show for the whole countdown, or only in the final stretch?
  Proposed default: Show it for the whole countdown view (before midnight), as a line under the timer.

Q1.2 [nice-to-know] What breakpoint counts as "mobile"?
  Proposed default: max-width 600px, matching any existing breakpoint in styles.css.

Answer: defaults accepted (no blocking questions; the human was not available, so the spec will proceed on these defaults).

READY
