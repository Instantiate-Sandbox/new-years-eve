## Context
- Engine (src/fireworks/engine.ts) only simulates bursts at a point: no rising shell, no launch from the ground.
- Particle speeds and gravity are normalised per ms and look too fast; gravity is applied via a 2D canvas (draw.ts).
- Layers today: dim z2, fireworks canvas z3, ticker/plug z5, overlay z6, footer z7, banner z8.
- Bottom of the screen is occupied by the plug bar and a brand footer (fixed).
- Issue asks for crowd silhouettes between background and fireworks, aria-hidden.

## Round 1 · 2026-12-31
Q1.1 [blocking] Should the crowd sit above the dim layer (stay dark and readable) or below it (dimmed with the background)?
  Proposed default: Above the dim layer (z between dim and fireworks), so silhouettes stay a crisp dark layer against the lit sky.

Q1.2 [blocking] Where should the crowd stand: at the very bottom of the viewport, or just above the plug bar and footer so it is not hidden?
  Proposed default: Just above the plug bar (bottom: footer + plug height), full width, roughly 10-14% of viewport height.

Q1.3 [blocking] Crowd style: generic abstract silhouettes (heads, shoulders, raised arms, a few phones), or something themed?
  Proposed default: Generic single-colour (near-black navy) SVG silhouettes with varied heights, a few raised arms/phones; no theming.

Q1.4 [nice-to-know] Should the crowd animate (gentle sway, lit rim from bursts) or be static?
  Proposed default: Static, no animation (keeps reduced-motion simple and cheap on mobile).

Q1.5 [blocking] Speed targets: how long should a shell take to rise and a burst to fade?
  Proposed default: Rise about 1.2-1.8 s with deceleration, burst fade/fall about 3-4.5 s, roughly 40% slower than now; reduced-motion keeps the existing gentle mode, slower still.

Q1.6 [nice-to-know] Keep the current script/timeline of launches (same times and kinds) and only change how each is rendered?
  Proposed default: Yes: keep script.ts timings and burst kinds; add a rising shell per launch ending at the burst point (burst point in top half), and stagger overlapping launches.

Q1.7 [nice-to-know] Add sound or any new dependency?
  Proposed default: No sound (it was removed in #12) and no new dependencies; stay with the existing canvas 2D engine.

## Answers
Q1.1: Above the dim layer (z between dim and fireworks), so silhouettes stay a crisp dark layer against the lit sky. (proposed default accepted)
Q1.2: Just above the plug bar (bottom: footer + plug height), full width, roughly 10-14% of viewport height. (proposed default accepted)
Q1.3: Generic single-colour (near-black navy) SVG silhouettes with varied heights, a few raised arms/phones; no theming. (proposed default accepted)
Q1.4: Static, no animation (keeps reduced-motion simple and cheap on mobile). (proposed default accepted)
Q1.5: Rise about 1.2-1.8 s with deceleration, burst fade/fall about 3-4.5 s, roughly 40% slower than now; reduced-motion keeps the existing gentle mode, slower still. (proposed default accepted)
Q1.6: Yes: keep script.ts timings and burst kinds; add a rising shell per launch ending at the burst point (burst point in top half), and stagger overlapping launches. (proposed default accepted)
Q1.7: No sound (it was removed in #12) and no new dependencies; stay with the existing canvas 2D engine. (proposed default accepted)

READY
