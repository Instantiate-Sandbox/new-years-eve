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

Task 4 done: axe tests in `src/a11y.test.tsx` already scan every phase (banner phases and both dimmed phases) and pass with the new elements; README updated.

## Manual check list (real browser)
- Mobile (<=600px): banner strip vs countdown, carousel controls, card, plug bar, footer, safe-area inset; no overlap.
- Tablet/desktop: banner bottom-right above footer; check it against the centred plug bar on narrow tablets.
- Dim: fades 1s into/out of family and midnight shows; instant with reduced motion; clicks pass through.
- Banner readable over countdown/final overlays (z 8).

## Needs human
- Real-browser check on mobile and tablet (no browser in this worker; layout is covered only by CSS assertions).

## Resume here
Implement complete. Next phase: verify.

Verify done: all repo.yaml checks pass; see verify.md.
## Resume here
Verify complete. Next phase: review (open PR). Real-browser check still needed.

Review phase: team feedback ("All good just push it through") received; no changes requested. Real-browser check remains under Needs human.

## Release
- PR #12 merged 2026-12-31. main ci green (run 52960584490); coverage.min 0 (no coverage command), so n/a.
- No release-please or tags in this repo; release = GitHub Pages deploy: https://github.com/Instantiate-Sandbox/new-years-eve/actions/runs/52960584440 (success).
- Still open for a person: real-browser check on mobile/tablet.

Learn done: memory written, REQ-10 marked built.
