# Spec: issue 23, fireworks replay on visit (REQ-23)

## Goal
When a visitor opens the site after the real midnight show has finished (phases `happy` and `greeting`), replay the last 60 s of the midnight show at 8x speed (about 7.5 s wall-clock) over the normal background, then show the "Happy New Year from Instantiate" message. Once every particle is gone, the background returns to about 90% opacity so the 2026 year-in-review carousel is usable. The replay runs once per browser session.

## Scope
- New replay mode in the existing fireworks canvas: it reuses the `midnight` script and engine, with a time source that maps wall-clock to show offset `MIDNIGHT_SHOW_MS - 60_000 + 8 * elapsed`.
- A replay controller (hook and small state machine) with states `idle → playing → message → settling → done`. It decides whether to replay, handles skip, and writes the sessionStorage flag.
- Wiring in `App`/`Stage`/`HappyView`: the dim overlay and `Crowd` show while playing; the message shows after; the background is dimmed to 0.9 after the show, with the carousel running throughout.
- Test mode: `?test=NYE2026` plus a way to force the replay (see AC 9).
- Reduced-motion path and skip control.

## Non-goals
- No changes to the live family or midnight shows, the countdown, or timeline boundaries.
- No backend, analytics, or new dependencies.
- No change to the show script or engine determinism (the replay only changes the offset the engine is driven with).
- No replay during `before`, `day`, `family`, `evening`, `countdown`, `final` or `midnight`.

## Definitions
- Replay window: show offsets 540 000 to 600 000 ms of the midnight show, which includes the finale (the finale starts at 92% of 600 s = 552 s).
- Replay speed: `REPLAY_SPEED = 8`. Replay duration: `REPLAY_WINDOW_MS / REPLAY_SPEED = 7 500 ms`.
- Settle: the engine has no live particles or shells. Particle life is capped by `MAX_LIFE_MS` (about 7.7 s with gentle motion), so a launch at window end clears within that bound. Under 8x the replay engine must still be stepped until empty after the window ends, using real time at 1x for the tail.
- Final background opacity: `--replay-bg-opacity: 0.9`.

## Acceptance criteria
1. **Replays after the real show.** Given phase is `happy` or `greeting`, no session flag is set, and reduced motion is off, when the page loads, then the fireworks canvas mounts in replay mode with the dim overlay and crowd, and the message is not yet shown.
2. **8x speed over the last 60 s.** Given replay mode, when `t` ms of wall-clock have elapsed (`0 ≤ t ≤ 7 500`), then the engine is driven to show offset `540 000 + 8t`, and replay playback ends at `t = 7 500` (offset 600 000). Verified with a fake clock and a spy on `engine.stepTo`.
3. **Message after replay.** Given the replay has reached 7 500 ms, when it ends, then the "Happy New Year from Instantiate" heading (`HappyView`) is shown. The message is not in the DOM or the accessibility tree while the replay is playing.
4. **Fireworks finish before the site is usable.** Given the replay window has ended, when the engine still has live particles or shells, then the canvas keeps stepping at 1x until the engine is empty, then fades out (about 1 s) and unmounts. The background stays dimmed until then.
5. **Background returns to ~90%.** Given the canvas has unmounted, when settle completes, then the background (dim overlay) is at 0.9 opacity (`data-replay="done"` and a CSS custom property or class asserted in tests), pointer events are not blocked, and the carousel and its controls respond to input. It never reaches 0.9 while any particle is live.
6. **Year in review keeps cycling.** Given the replay is in any state, when time advances, then the carousel continues auto-advancing and is not paused, remounted or reset by the replay.
7. **Once per session.** Given the replay has started once, then `sessionStorage['nye:replay-seen']` is `'1'`. When the page is reloaded in the same session, then no replay runs and the message with the 90% background shows immediately. A new session replays again. If `sessionStorage` throws (privacy mode), the replay still runs and the flag falls back to in-memory.
8. **Only when the real show is over.** Given phase is any of `before` to `midnight`, when the page loads, then no replay runs and behaviour is unchanged (existing tests pass). Given the visitor is on the page when the phase changes from `midnight` to `happy` (real show just ended), then no replay runs, since they just watched it, and the flag is set.
9. **Test mode forces replay.** Given `?test=NYE2026` and the simulated clock in `happy` or `greeting`, when the replay force control in `TestPanel` is pressed (or the query includes `replay=1`), then the replay runs regardless of the session flag, and it can be re-triggered. Without `?test=NYE2026` both are ignored. The replay driven by the simulated clock stays deterministic (same script and seed).
10. **Skip.** Given the replay is playing, when the visitor clicks, taps or presses any key, then the replay jumps to the message state. Remaining particles are cleared, the canvas fades out immediately, and the background goes to 90% (reduced-motion: no fade). The listener is removed afterwards. The flag is set.
11. **Reduced motion.** Given `prefers-reduced-motion: reduce`, when the page loads in `happy` or `greeting`, then no canvas mounts and no replay runs. The message shows directly with a static 90% background, with no transitions.
12. **Accessibility (WCAG 2.2 AA).** The canvas and dim overlay are `aria-hidden`. A visually hidden `role="status"` text such as "Replaying the fireworks. Press any key to skip." is announced while playing, and is removed after. Focus is never trapped. The message heading is reachable and the existing a11y test passes (no new axe violations in each state). Skip works from the keyboard. No element flashes more than 3 times per second beyond what the existing show already does.
13. **Canvas fallback.** Given `getContext('2d')` returns null, when replay would start, then the existing `show-fallback` is used. The state machine still progresses on timers and reaches the message and 90% background.
14. **Lifecycle safety.** Given the component unmounts mid-replay or the tab is hidden and shown, then timers and rAF are cancelled, with no state updates after unmount. On visibility restore the replay resyncs to the elapsed wall-clock (or ends if past 7.5 s) and does not replay again.

## UX notes
- Playing: dim overlay on, crowd silhouette, fireworks canvas, carousel visible dimmed behind it, small "Press any key to skip" hint at the bottom (brand styles, not blocking content).
- Message: `HappyView` fades in (about 0.6 s) while the canvas tail finishes. Brand: Instantiate logo and existing `.happy` styles.
- Done: dim overlay at 0.9, so the carousel and Banner/Footer are interactive.
- Loading, empty and error states: none; there are no network calls. Canvas failure falls back as in AC 13.

## Data and API changes
- None server-side. Client only: a sessionStorage key `nye:replay-seen`, and constants `REPLAY_WINDOW_MS = 60_000`, `REPLAY_SPEED = 8`, `REPLAY_BG_OPACITY = 0.9` in `src/fireworks/replay.ts`.
- `Fireworks` gets an optional prop (`mode: 'live' | 'replay'`, `onWindowEnd`, `onSettled`). The default is `live`, so existing behaviour and tests are untouched.
- Engine unchanged. If a `isEmpty()` accessor is needed, add it as a backwards-compatible method.

## Security and privacy
- Only a non-identifying session flag is stored, and nothing is sent anywhere. The test controls stay gated by the exact `?test=NYE2026` check. No new third-party code.

## Risks and open assumptions
- Phase source: replay is keyed on the phase from `getPhase(now)` (the visitor's local time, per the existing timeline), so "after midnight" means local midnight on Jan 1. Assumed the same as the "target zone" in Q1.3.
- During `greeting` (from Jan 2) the replay still runs once per session (assumed, since the request says "on visit"). Easy to restrict to `happy` if the team prefers.
- The settle bound depends on `MAX_LIFE_MS` (about 7.7 s), so total time to usable is about 7.5 s plus up to about 8 s. A safety timeout (15 s) forces done and clears the engine, to guarantee the site becomes usable.
- 8x stepping must not spike CPU: the engine steps at a fixed 16 ms, so 8x means 8 steps per frame at 60 fps (about 470 steps/s). The particle cap bounds cost. The per-frame step count is capped (as in the existing `resync` behaviour on big jumps). Verify on the devices tests.
- Skip on any key could trigger on a Tab press. Accepted per Q1.7; Tab still moves focus normally (we don't `preventDefault`).

## Repos touched and order of work
Only Instantiate-Sandbox/new-years-eve (home). Order: (1) `replay.ts` constants and pure offset mapping with tests, (2) `Fireworks` replay mode, (3) replay controller hook and session flag, (4) wiring in `App`/`Stage`/`HappyView` and CSS, (5) skip, reduced motion and a11y, (6) test-mode force control. Update `.asdlc/repo.yaml` commands only if the plan finds them still null; they are not part of this change.
