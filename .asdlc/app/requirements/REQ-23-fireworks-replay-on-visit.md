---
status: built
issue: 23
---
# REQ-23: Fireworks replay on visit

On visit, replay the last 60s of the virtual fireworks show at 8x realtime, then show the Happy New Year from Instantiate message. Afterwards restore background opacity to ~90% so the site is usable; 2026 year-in-review cycling continues in the background. Fireworks must be finished before the site becomes usable.

Open questions: replay frequency (every visit vs once), test-clock interaction, exact 8x semantics.

Refined by issue #26 (replay dim lightened, carousel lifted above it): built, PR #27 merged 2026-12-31, deployed via GitHub Pages. See .asdlc/app/memory/replay-layering.md.
