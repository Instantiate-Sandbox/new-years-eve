## Context
- Replay dims the page with `.fireworks-dim.is-bg` at `--replay-bg-opacity: 0.9` (src/styles.css:118).
- The dim layer is z-index 2, above the carousel (cards and controls), so both look dimmed. Pointer events pass through, which is why the controls still click.
- The same dim layer is used for the live show (`is-active`, opacity 1); that must not change.
- The fix is CSS-level: lower the replay dim and lift the carousel controls above it.

## Round 1 · 2026-12-31
Q1.1 [blocking] What dim level should replay use so the background and the event/memory text are clearly visible while fireworks still stand out?
  Proposed default: 0.35 (was 0.9), tuned so text keeps WCAG 2.2 AA contrast.

Q1.2 [blocking] Should the event/memory card text sit above the dim layer (undimmed), or only be less dimmed?
  Proposed default: Lift the whole carousel (card and controls) above the dim layer during replay only. The text is then undimmed, and AA contrast comes from the card's own background.

Q1.3 [blocking] Should the controls (prev/next/dots/pause) be fully opaque and in front during replay?
  Proposed default: Yes. Put them above the dim layer, but below the fireworks canvas so shells still draw over them.

Q1.4 [nice-to-know] Should the replay hint pill (z 6) and the countdown/ticker stay as they are?
  Proposed default: Yes, unchanged.

Q1.5 [nice-to-know] Should the live show (non-replay) dim stay exactly as is?
  Proposed default: Yes. Only the replay-specific rules change.

## Answers
Q1.1: 0.35 (was 0.9), tuned so text keeps WCAG 2.2 AA contrast. (proposed default accepted)
Q1.2: Lift the whole carousel (card and controls) above the dim layer during replay only. The text is then undimmed, and AA contrast comes from the card's own background. (proposed default accepted)
Q1.3: Yes. Put them above the dim layer, but below the fireworks canvas so shells still draw over them. (proposed default accepted)
Q1.4: Yes, unchanged. (proposed default accepted)
Q1.5: Yes. Only the replay-specific rules change. (proposed default accepted)

READY
