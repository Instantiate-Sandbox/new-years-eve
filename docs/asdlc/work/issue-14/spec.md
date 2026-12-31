# Spec: issue 14, realistic fireworks and crowd silhouettes

## Goal
Make the fireworks scene look like a real show. Each launch becomes a shell that rises from the ground with deceleration, bursts in the top half of the screen, then fades and falls under gravity at a believable pace. A static crowd of silhouettes stands along the bottom, above the dim layer and below the fireworks. Existing timeline, banner, dimming and `?test=NYE2026` behaviour stay as they are.

## Scope
- `src/fireworks/engine.ts`: add a rising-shell phase per launch. The shell has a ground start, a burst point, a rise time of 1.2-1.8 s and ease-out deceleration. After burst time the existing particle model runs, with slower speeds and longer life. Gravity acts downward.
- `src/fireworks/draw.ts`: draw the shell with a fading tail, burst trails and glow, and particle fade. Keep the `reduced` branch.
- `src/fireworks/script.ts`: keep timings, kinds and colours. Launch `t` becomes the *burst* time. The shell starts earlier (`t - rise`). The burst `y` is clamped to the top half (`y <= 0.5`). Overlapping launches get a small deterministic stagger.
- New `src/components/Crowd.tsx` (inline SVG, `aria-hidden`) plus CSS in `src/styles.css`. Mounted in `Stage.tsx` for the same phases that show fireworks (`family`, `midnight`).
- Layer order: dim z2 < crowd z3 < fireworks canvas z4. The fireworks z-index moves from 3 to 4. Ticker/plug z5, overlay z6, footer z7 and banner z8 are unchanged.
- Update the existing engine, Fireworks, a11y and styles tests. Add Crowd tests.

## Non-goals
- No sound, no new dependencies, no WebGL. Stay on canvas 2D.
- No crowd animation (static) and no themed or branded crowd.
- No change to show length, phase timeline, banner, dim behaviour or test-mode controls.
- No browser or e2e tests (not available in the worker).

## Acceptance criteria
1. **Shell launches from the ground.** Given a launch with burst time T and burst point (x, y), when the engine is stepped to a time in `[T - rise, T)`, then a shell exists. Its x is near the burst x and its y runs from the bottom (about 1.0) up towards y. Its y never increases (it only rises).
2. **Rise duration and deceleration.** Given any launch, then the shell's rise time is between 1200 and 1800 ms, and its upward speed in the last quarter of the rise is lower than in the first quarter.
3. **Burst in the top half.** Given any script from `buildScript` (family or midnight), then every launch has `y <= 0.5`. When the shell reaches its burst time, the shell is removed and the burst particles originate at (x, y).
4. **Gravity fall, no top-to-bottom streaks.** Given a burst, when time advances, then the mean vertical position of its particles moves downward (gravity) only after the initial radial expansion. At burst time the particles' mean y is within a small tolerance of the burst y, and at the start no particle's speed exceeds a defined max (see AC5).
5. **Slower pacing.** Given the burst speed and life constants, then the median particle speed is at least 35% lower than before, and burst particle life falls within 3000-4500 ms (full) and is longer for gentle mode. Constants are exported so tests can assert them.
6. **Reduced motion.** Given `prefers-reduced-motion`, then the engine runs gentle mode: fewer particles, slower still (speed at most 0.6x the full-mode speed), no flicker, and a simple soft shell. The sky is never empty during a launch window.
7. **Staggered launches.** Given launches with burst times within 300 ms of each other, then the script spaces them by at least 120 ms and is still deterministic for a given seed (the same output twice).
8. **Realism in drawing.** Given particles and a shell, when `draw` runs against a mock 2D context, then it draws a shell tail (line or gradient) for each shell, a trail line for trail particles, a glow circle for young particles, and alpha that falls to 0 at end of life. In reduced mode it draws no trails and no flicker.
9. **Engine safety.** Given the existing contract, then `resync`, backward clock scrub, the particle cap (`MAX_PARTICLES`, `reducedCap`) and `MAX_LIFE_MS` (updated to cover rise plus the longest life) all still hold. Joining mid-show at offset X gives the same state as stepping from 0 to X.
10. **Crowd rendering.** Given phase `family` or `midnight`, when the Stage renders, then one crowd element exists with `aria-hidden="true"` and no focusable children. It contains an SVG with at least 12 silhouettes of varying height, and at least one has a raised arm or phone. It is a single near-black navy fill (a CSS variable).
11. **Crowd layout.** Given any viewport, then the crowd is `position: fixed`, full width, `pointer-events: none`, with its bottom edge at `calc(var(--bar-h))` (above the plug bar and footer). Its height is `clamp` to about 10-14vh. It is not hidden behind the plug bar or footer.
12. **Layer order.** Given the stylesheet, then z-index values satisfy dim < crowd < fireworks canvas < ticker/plug < overlay < footer < banner. The crowd and canvas both have `pointer-events: none`.
13. **Crowd lifetime.** Given phases other than `family` and `midnight` (waiting, final, and so on), then no crowd is rendered.
14. **Unchanged behaviour.** Given the existing tests for banner, dim overlay, test mode (`?test=NYE2026`), timeline and the show fallback, then they pass unchanged, except for the z-index assertions updated for AC12. `a11y.test.tsx` has no new violations.
15. **Quality gates.** `lint`, `typecheck`, `test`, `build` from `.asdlc/repo.yaml` pass. Coverage does not drop.

## UX notes
- Brand: the app's own palette (navy background, brand firework colours). The crowd uses a near-black navy, such as `--crowd` defined next to the other brand variables in `brand.css`.
- States: crowd is static and visible for the whole show, including reduced motion. The canvas-unavailable fallback (`show-fallback`) keeps working. The crowd still renders there, since it is plain SVG.
- Mobile: the crowd scales with the viewport width (`preserveAspectRatio="xMidYMax slice"`), and the banner strip and plug bar stay readable above and below it. The crowd must not cover the banner text. The banner sits at z8 and is unchanged.
- Dim: while dimmed, the crowd stays crisp and dark against the lit sky (it sits above the dim layer by design).

## Data, API, security
- No data, API or migration changes. No new network calls.
- Security and privacy: none. The SVG is inline and static, with no user input and no external assets.

## Risks and open assumptions
- Assumes launch `t` in the script becomes the burst time. Test-mode scrubbing relies on `resync`, so the shell phase must be derived from the simulated clock, not wall time.
- The first shells of a show may need to start before show time 0 (burst at `t < rise`). Clamp them so the shell starts at show offset 0 with a shorter rise. This is a documented edge case with a test.
- Moving the canvas to z4 could collide with the `z-index: 4` carousel controls (`styles.css:36`). Verify visually in jsdom-level checks and check the order in CSS. The fallback is to put the crowd at z2 after the dim in DOM order.
- Real-device look cannot be verified in this worker (no browser). Pacing is asserted with numeric tests only. A human should eyeball the show on desktop and mobile.
- Performance: shell tails add few draw calls. The cap keeps the total particle count bounded.

## Repos and order of work
Home repo only (`Instantiate-Sandbox/new-years-eve`):
1. Engine and script (shell phase, slower constants, stagger), test first.
2. Draw (shell tail, glow, fade).
3. Crowd component, CSS, layering and the Stage mount.
4. Update existing tests, fill in `.asdlc/repo.yaml` commands if still null, and run the gates.
