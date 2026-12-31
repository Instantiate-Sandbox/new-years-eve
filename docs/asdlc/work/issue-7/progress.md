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
Plan done. Next phase: implement (start at Task 1).

## Implement
- Task 1 (timeline, zones) and Task 2 (running test clock, panel) done and pushed. Hero/final views (Task 5 views) added early; brand/tests follow.

### Fireworks root-cause investigation (Task 3, step A; `src/fireworks/Fireworks.devices.test.tsx`)
Repro tests were run against the unchanged `Fireworks.tsx` before any fix:
- **CONFIRMED (failing before fix):** canvas backing size was set only on mount and `resize`. After `orientationchange`, a `visualViewport` resize (mobile address bar hiding or showing) and a tab returning to visible, the canvas kept its old size (e.g. 780x1688 after rotating to 844x390) while CSS stretched it to the new viewport, so the show was squashed or cropped. A phone rotating or scrolling the address bar is the likeliest cause of "no/wrong fireworks" in the field.
- Not reproducible in jsdom (tests passed on old code): canvas size at the 6 viewports, a particle drawn within 2 s at each size, joining mid-show (21:02, 00:05), the page switching into the show by itself at 21:00 without reload, reduced motion drawing a non-empty canvas, return from a 90 s hidden tab.
- Also fixed because it is wrong even if not the visible cause: engine interpolation used wall `performance.now()` between 250 ms ticks, so a simulated clock at 8x was not driven by the simulated rate; sounds were skipped for reduced motion; the family show was sparse (one small burst every ~4 s).
- Cannot be checked here: a real phone or tablet (GPU/canvas limits, battery saver). Listed under Needs human.
