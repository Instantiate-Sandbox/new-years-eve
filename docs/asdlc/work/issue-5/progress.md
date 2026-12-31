# Progress: issue 5
## Resume here
Intake done (issue rewritten, REQ-5 draft, labelled asdlc:clarify). Next phase: clarify. Open questions are listed in the issue (timezone for 9am/12am, image generation method, scene/panel list; REQ-2 said 9pm fireworks, the issue says 9am — confirm).

## Resume here
Clarify done (qa.md READY, REQ-5 ready). Next phase: spec.

## Resume here
Spec done (spec.md written; restored qa.md Resolutions section that was deleted in the working tree). Next phase: plan.

## Resume here
Plan done (plan.md, 10 tasks; restored qa.md again from git). Next phase: implement (inline). Start at Task 1.

## Implement done
All 10 tasks done and pushed; lint, 153 tests and build pass (verify.md maps AC1–15). Notes:
- `jest-axe` added as devDependency (installed fine).
- `AudioProvider.available` is now also true when `AudioContext` exists, so the sound button shows without bundled music (firework synth sounds need it).
- Firework "shell launch streak" from the spec was not built (trails and glow only).
- The Plug/credits bar is a fixed bottom strip in idle phases; Ticker is fixed at the top.

## Needs human
- Visual check on real desktop, laptop and phone: SVG backdrop quality, card/controls/plug bar overlap on small screens, carousel transitions.
- Fireworks performance on a mid-range phone, and listen to the synthesised firework sounds (no browser or audio in the worker).
- Story 4 (Socceroos, Egypt, Dallas Stadium) is shown as supplied and not independently verified.

## Resume here
Implement complete. Next phase: verify/review (open PR).

## Resume here
Verify done (lint, tests, build re-run green; verify.md current). Next phase: review (open PR).

## Review
PR opened for asdlc/issue-5 (see PR). Reviewer/human to do the visual checks listed under Needs human above.

## Release
- PR #6 merged 2026-12-31; no release-please/release PR open; no tags (repo releases via GitHub Pages deploy).
- main ci: success (https://github.com/Instantiate-Sandbox/new-years-eve/actions/runs/52912084271)
- Deploy to GitHub Pages: success (https://github.com/Instantiate-Sandbox/new-years-eve/actions/runs/52912084169)
- Coverage: no coverage command configured; coverage.min = 0, so the threshold is trivially met.
- Visual/audio checks under "Needs human" above are still open.
