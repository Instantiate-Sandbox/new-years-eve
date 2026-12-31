## Context
- Issue #23: on visit, replay the last 60s of the fireworks show at 8x, then show the Happy New Year from Instantiate message.
- Afterwards the background returns to ~90% opacity and the 2026 year-in-review cycling stays usable.
- Repo is a Vite/React app with src/fireworks, src/clock, src/testmode and src/timeline.ts already in place.
- Related: REQ-14, REQ-10.

## Round 1 · 2026-12-31
Q1.1 [blocking] Should the replay run on every visit, or only once per session?
  Proposed default: Once per browser session (sessionStorage); reloads in the same tab skip it.

Q1.2 [blocking] Does "8x" mean the last 60s of show-time compresses to ~7.5s of wall-clock?
  Proposed default: Yes, 60s of show-time plays in ~7.5s.

Q1.3 [blocking] When should the replay run relative to the real show and the live countdown?
  Proposed default: Only when the real show is over (after midnight at the target zone). During the live countdown or real show, behave as today.

Q1.4 [blocking] What happens after the replay ends?
  Proposed default: Show the Happy New Year message, fade the fireworks canvas out, then return the background to ~90% opacity once all particles are gone.

Q1.5 [nice-to-know] How should reduced-motion visitors be handled?
  Proposed default: Skip the replay and show the message directly, with a static background at ~90% opacity.

Q1.6 [nice-to-know] Should the test clock/test mode be able to trigger or force the replay?
  Proposed default: Yes, a test-mode flag forces the replay so it can be tested deterministically.

Q1.7 [nice-to-know] Should visitors be able to skip the replay?
  Proposed default: Yes, any click, tap or key press skips to the message.

## Answers
Q1.1: Once per browser session (sessionStorage); reloads in the same tab skip it. (proposed default accepted)
Q1.2: Yes, 60s of show-time plays in ~7.5s. (proposed default accepted)
Q1.3: Only when the real show is over (after midnight at the target zone). During the live countdown or real show, behave as today. (proposed default accepted)
Q1.4: Show the Happy New Year message, fade the fireworks canvas out, then return the background to ~90% opacity once all particles are gone. (proposed default accepted)
Q1.5: Skip the replay and show the message directly, with a static background at ~90% opacity. (proposed default accepted)
Q1.6: Yes, a test-mode flag forces the replay so it can be tested deterministically. (proposed default accepted)
Q1.7: Yes, any click, tap or key press skips to the message. (proposed default accepted)

READY
