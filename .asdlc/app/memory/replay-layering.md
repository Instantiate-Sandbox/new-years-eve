# Replay overlay layering

Fact: the replay dim is `--replay-bg-opacity` (0.35 after #26). `.stage[data-replay='done'] .carousel` is lifted to `z-index: 3`, above the dim. The carousel has an opaque full-screen `--surface` background, so the dim isn't visible over it.
Why: #26 fixed replay text and controls that looked dimmed. It was a CSS-only change, and styles and the DOM state were unit-tested without a browser.
How to apply: for replay visual issues, change CSS and the `data-replay` hook on `.stage`; don't touch TS. If the dim should show again, make the carousel background translucent. Visual stacking needs a real-browser check, which the worker can't do.
