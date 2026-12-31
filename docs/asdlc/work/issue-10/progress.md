# Progress: issue 10
Phase intake: done. Issue rewritten, labels updated (asdlc:clarify), REQ-10 drafted.

## Resume here
Clarify complete: round 1 answered, qa.md marked READY, REQ-10 status ready. Next phase: spec.

Phase spec: done. spec.md written (14 acceptance criteria; audio fix-or-remove rule defined, removal expected).
## Resume here
Next phase: plan.

Phase plan: done. plan.md written (4 tasks: audio fix/remove, dim overlay, banner, a11y/docs).
## Resume here
Next phase: implement (strategy inline). Start with Task 1 (audio diagnosis).

## Audio diagnosis
No small, test-reproducible cause found in `AudioProvider` (context created/resumed in the tap, `canSound` gating, mute/gain look correct). Real audio can't be heard in this worker, so no failing repro test is possible. Per the spec rule: removal.

Task 1 done: audio/sound/MiniPlayer/Credits/tracks removed, CSS, tests, README, CREDITS.md updated; lint, 233 tests, build pass.
## Resume here
Next: Task 2 (dim overlay), then Task 3 (banner), Task 4 (a11y/docs).

Task 2 done: DimOverlay (rendered inside Stage, not AppView, so z-index 2 sits inside the stage stacking context below the canvas z3).

Task 3 done: Banner (z 8 so it shows over countdown overlays; mobile strip above plug bar); dim colour moved to brand token --dim.
