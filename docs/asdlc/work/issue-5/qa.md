## Context
- Existing site (REQ-2) is a single SVG/canvas Harbour scene driven by a time-phase machine in src/timeline.ts.
- Phases use the visitor's local time; family fireworks run 9pm for 3 min, midnight show runs 10 min.
- A test-mode (code prompt + panel) already exists for previewing phases.
- No image-generation model is available in the pipeline; Claude can author SVG/code but not raster art.
- Issue says "9am" for the subdued show; REQ-2 and the code use 9pm.

## Round 1 · 2026-12-31
Q1.1 [blocking] Should the subdued fireworks be at 9pm (as built, and "family fireworks" tradition) rather than 9am?
  Proposed default: 9pm; 9am is read as a typo for the family-friendly early show.

Q1.2 [blocking] How should "baked-in generated artwork" be produced, given Claude has no raster image model here?
  Proposed default: Claude authors rich, layered, hand-crafted SVG scene illustrations (gradients, filters, textures) committed as static asset files in the repo, rendered as images (not drawn at runtime on canvas). If you can supply raster images (e.g. from Midjourney or similar), drop them in src/assets and we use those instead.

Q1.3 [blocking] Time zone for the 9pm and midnight triggers: viewer local time or fixed Australia/Sydney (AEDT)?
  Proposed default: viewer local time (as built), with the existing test mode as the preview/override.

Q1.4 [blocking] Which scenes should get artwork, and how many carousel panels?
  Proposed default: one panel per existing time phase scene plus story panels: 8 panels total, each a full-screen Australian 2026/loved-Australia story with its own backdrop (e.g. Sydney Harbour, Uluru, Great Barrier Reef, Bondi, outback night sky, Melbourne laneways, Tasmania, bushland wildlife).

Q1.5 [blocking] "Positive events from 2026" can't be verified reliably (my knowledge is limited). May the stories be timeless Australian favourites, with only sourced 2026 items included?
  Proposed default: yes; use well-documented loved-Australia facts, each with a Wikipedia source link, and include 2026 events only where a source can be cited.

Q1.6 [nice-to-know] Should fireworks and carousel coexist with the existing countdown/greeting overlays and music?
  Proposed default: yes; carousel replaces the single scene as the main stage, countdown and greeting overlays stay on top, existing audio unchanged.

Q1.7 [nice-to-know] Carousel behaviour: loop endlessly, auto-advance?
  Proposed default: loop, no auto-advance; arrows, swipe, and keyboard left/right; reduced-motion switches to a fade and fewer particles.
