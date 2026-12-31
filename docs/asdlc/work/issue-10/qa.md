## Context
- Site is a Vite + React app; fireworks in src/fireworks, audio in src/audio (AudioProvider, music.ts) and src/fireworks/sound.ts.
- Test mode is ?test=NYE2026 (REQ-5); sound toggle exists from REQ-7.
- Issue says: fix audio only if easy, otherwise remove the feature and its toggle.
- Banner shows only outside fireworks mode; WCAG 2.2 AA and reduced motion apply.

## Round 1 · 2026-12-31
Q1.1 [blocking] How long should we spend diagnosing audio before removing it?
  Proposed default: Diagnose in one short pass (autoplay/unlock, test-mode path, muted state); fix if it's a small change, otherwise remove sound, toggle, and related code and tests.

Q1.2 [blocking] How dark should the background get during fireworks?
  Proposed default: Near-black overlay (about 85% opacity) over the existing background, faded in and out over about 1s (instant if reduced motion), with fireworks canvas above it.

Q1.3 [blocking] Exact banner text and style?
  Proposed default: "Happy 2027 from Instantiate", using existing Instantiate brand colours, small pill/card, with a contrast ratio of at least 4.5:1.

Q1.4 [blocking] Where does the banner sit on mobile and tablet?
  Proposed default: Bottom-right on desktop and tablet; on mobile, a centred strip at the bottom with safe-area padding, never covering the countdown, story carousel controls or main content.

Q1.5 [nice-to-know] Should the banner be dismissible?
  Proposed default: No; it is small and non-interactive, and hidden whenever fireworks are active.

Q1.6 [nice-to-know] Should the banner show in all non-fireworks states (before midnight, after the show, test mode)?
  Proposed default: Yes, every state where fireworks are not running.

## Answers
Q1.1: Diagnose in one short pass (autoplay/unlock, test-mode path, muted state); fix if it's a small change, otherwise remove sound, toggle, and related code and tests. (proposed default accepted)
Q1.2: Near-black overlay (about 85% opacity) over the existing background, faded in and out over about 1s (instant if reduced motion), with fireworks canvas above it. (proposed default accepted)
Q1.3: "Happy 2027 from Instantiate", using existing Instantiate brand colours, small pill/card, with a contrast ratio of at least 4.5:1. (proposed default accepted)
Q1.4: Bottom-right on desktop and tablet; on mobile, a centred strip at the bottom with safe-area padding, never covering the countdown, story carousel controls or main content or other controls.
Q1.5: No; it is small and non-interactive, and hidden whenever fireworks are active. (proposed default accepted)
Q1.6: Yes, every state where fireworks are not running. (proposed default accepted)

## Decision
All round 1 questions answered (Q1.4 refined: also never covers other controls). Definition of Ready met.

READY
