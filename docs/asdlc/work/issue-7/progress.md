# Progress: issue 7

## Resume here
Intake done (issue rewritten, labels set to asdlc:feature + asdlc:clarify, REQ-7 drafted). Next phase: clarify.

## Notes
- Issue author is `instantiate-build`, not the trusted login `shaundomingo`. Intake only restated the text; clarify/spec should have shaundomingo confirm the six changes before they steer the work.
- Item 1 needs root-cause investigation before any fix.

## Clarify
- Round 1 written to qa.md (5 questions). Awaiting answers from shaundomingo.

## Clarify (round 1 answered)
- All answers merged in qa.md. New scope: family show 21:00-21:05, big countdown from 23:30, music-not-playing bug. Marked READY; REQ-7 status set to ready.


## Spec
- spec.md written. Found: tracks.ts is empty, so music never played (synth music assumed). Family show 21:05, countdown from 23:30.

## Resume here
Spec done. Next phase: plan.

## Plan
- plan.md written: 7 tasks (timeline, test clock, fireworks root cause, sound, hero countdown, brand, verify).

## Resume here
Verify done (see verify.md). Next phase: review, open the PR.

## Implement
- Task 1 (timeline, zones) and Task 2 (running test clock, panel) done and pushed. Hero/final views (Task 5 views) added early; brand/tests follow.

### Fireworks root-cause investigation (Task 3, step A; `src/fireworks/Fireworks.devices.test.tsx`)
Repro tests were run against the unchanged `Fireworks.tsx` before any fix:
- **CONFIRMED (failing before fix):** canvas backing size was set only on mount and `resize`. After `orientationchange`, a `visualViewport` resize (mobile address bar hiding or showing) and a tab returning to visible, the canvas kept its old size (e.g. 780x1688 after rotating to 844x390) while CSS stretched it to the new viewport, so the show was squashed or cropped. A phone rotating or scrolling the address bar is the likeliest cause of "no/wrong fireworks" in the field.
- Not reproducible in jsdom (tests passed on old code): canvas size at the 6 viewports, a particle drawn within 2 s at each size, joining mid-show (21:02, 00:05), the page switching into the show by itself at 21:00 without reload, reduced motion drawing a non-empty canvas, return from a 90 s hidden tab.
- Also fixed because it is wrong even if not the visible cause: engine interpolation used wall `performance.now()` between 250 ms ticks, so a simulated clock at 8x was not driven by the simulated rate; sounds were skipped for reduced motion; the family show was sparse (one small burst every ~4 s).
- Cannot be checked here: a real phone or tablet (GPU/canvas limits, battery saver). Listed under Needs human.

### Tasks 3-7 done
- Task 3: fireworks fixed (canvas follows resize, orientationchange, visualViewport and visibility; engine `resync`, gentle reduced mode, show offset read from the clock via `getNow`, denser family show). Tests: `Fireworks.devices.test.tsx`, `engine.test.ts`.
- Task 4: `AudioProvider` rewritten. One AudioContext, created and `resume()`d in the tap, choice in `nye.sound`. Music (`music.ts`) and bangs share one timeline (`createTimeline`) with a 4 s look-ahead and a drift check that reschedules. Reduced motion no longer silences sound. Off above 2x. Button "Turn on sound" / "Sound on" shows from 20:30 and 23:30. Tests: `audio/sound.flow.test.tsx`.
- Task 5: `CountdownView` (hero, h/m/s, zone, throttled live region), `FinalView` (60 to 1). Overlay is the first child of `.stage`. Tests: `views/countdown.test.tsx`, `styles.test.ts`.
- Task 6: `brand.css`, self-hosted Plus Jakarta Sans (latin and latin-ext woff2 from the OFL `@fontsource-variable` package, licence in `src/assets/fonts/OFL.txt`), new logo, `Footer`, tokens-only `styles.css`. Tests: `brand.test.tsx`.
- Task 7: README updated; `pnpm lint`, `pnpm test` (all pass) and `pnpm build` pass.
- Deviations: sound button sits top-right under the header (not bottom-centre) because the bottom is taken by the carousel controls and the plug. Plug is now a `div` (one `footer` landmark). Firework palette moved into `draw.ts`.

### Traceability
| Criterion | Test file |
|---|---|
| 1.1-1.6 | `fireworks/Fireworks.devices.test.tsx`, `fireworks/engine.test.ts`, `fireworks/Fireworks.test.tsx` |
| 1.7, 4.1, 4.2 | `timeline.test.ts`, `timeline.zones.test.ts` |
| 2.1-2.7 | `audio/sound.flow.test.tsx`, `audio/audio.test.tsx`, `fireworks/sound.test.tsx` |
| 3.1-3.4, 4.3 | `views/countdown.test.tsx`, `styles.test.ts`, `App.test.tsx` |
| 5.1-5.7 | `clock/ClockProvider.test.tsx`, `testmode/testmode.test.tsx` |
| 6.1-6.5 | `brand.test.tsx`, `styles.test.ts` |
| 6.6, 7.1 | `a11y.test.tsx` (every phase incl. `final`), `brand.test.tsx` and `views/countdown.test.tsx` (phone, tablet, desktop viewports) |

## Needs human
- Real-device check on a phone, a tablet and a desktop (portrait and landscape, iOS Safari audio resume). Browsers and devices are not available in this worker; the fireworks root cause on a real phone is only partly reproduced (stale canvas size is confirmed in jsdom; GPU or battery-saver limits cannot be checked).
- Music is a synthesised score (no licensed tracks exist). If real music is wanted, supply CC0/CC-BY files and add them to `src/content/tracks.ts` and `CREDITS.md`.
- Issue author is `instantiate-build`, not a trusted login; scope was confirmed by shaundomingo in clarify.

## Review
- PR opened: https://github.com/Instantiate-Sandbox/new-years-eve/pull/8

## Release
- PR #8 merged 2026-12-31T11:25Z. No release-please flow or tags in this repo; release is the Pages deploy.
- ci on main: https://github.com/Instantiate-Sandbox/new-years-eve/actions/runs/52956009294 (success)
- Deploy to GitHub Pages: https://github.com/Instantiate-Sandbox/new-years-eve/actions/runs/52956009220 (success)
- Coverage: no coverage artifact (coverage.min 0, command null).

## Learn
- Memory written: audio-and-fireworks.md, testing-limits.md. REQ-7 marked built.
