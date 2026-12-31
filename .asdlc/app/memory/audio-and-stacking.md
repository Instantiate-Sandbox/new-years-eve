# Audio removed; stacking contexts

Audio (AudioProvider, MiniPlayer, Credits, tracks) was removed in issue #10; do not reintroduce without a way to verify it in a real browser.
Why: no test-reproducible cause could be found, and workers have no audio or browser.
How to apply: treat sound requests as new features needing a manual check; REQ-7 sound is superseded.

# Layering of overlays

DimOverlay lives inside Stage (z 2, below canvas z 3); Banner is z 8 so it shows over countdown overlays.
Why: placing the dim in AppView put it in a different stacking context and covered the fireworks.
How to apply: add new visual layers inside Stage and check z-index against these values.

# Layout is only CSS-asserted

Why: no browser in workers; mobile/tablet layout of banner/plug bar/footer was never visually checked.
How to apply: UI changes need a real-browser check listed under Needs human, or a dedicated worker.
