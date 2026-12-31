# Canvas layering and visual verification
Carousel controls (z4) sit under the fireworks canvas (z4, later in DOM); the canvas is pointer-events:none so clicks pass through. Keep that when changing layers (background < crowd < fireworks).
Why: breaking pointer-events silently blocks the controls.
How to apply: keep pointer-events:none on any overlay canvas. The worker has no browser, so pacing/look needs a human eyeball; list it under Needs human.
