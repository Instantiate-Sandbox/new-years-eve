# Progress: issue 26 (Replay mode visibility changes)

Type: bug · Priority: p2 · Repo: new-years-eve (home) · Related: REQ-23

## Done
- intake: issue rewritten into the template; labels set (asdlc:bug, p2, asdlc:clarify).
- No new REQ (bug in existing REQ-23 feature).

## Resume here
Next phase: clarify. Open question: desired replay overlay opacity, and whether controls should be fully opaque.

## Clarify
- Round 1 answered (all defaults accepted). qa.md marked READY.

## Resume here
Next phase: spec.

## Spec
- spec.md written from qa.md answers (all defaults accepted). Next phase: plan.
- Needs human (optional, non-blocking): real-browser visual check of replay stacking, no browser here.

## Resume here
Next phase: plan.

## Plan
- plan.md written: single task (CSS-only; reuse `.stage[data-replay='done']` as hook, no TS change).
- Needs human (optional, non-blocking): real-browser visual check of replay stacking; the opaque lifted carousel may hide the dim entirely.

## Resume here
Next phase: implement.

## Implement
- Task 1 done: `--replay-bg-opacity` 0.35; `.stage[data-replay='done'] .carousel { z-index: 3 }`; tests in styles.test.ts and replay.integration.test.tsx. lint, test, build pass.
- Needs human (optional, non-blocking): the lifted carousel has an opaque full-screen `--surface` background, so the 0.35 dim is no longer visible over it (kept per spec). Check in a real browser; no browser here.

## Resume here
Next phase: verify.

## Verify
- lint, test (378), build all pass; verify.md written. Visual browser check remains optional Needs human.

## Resume here
Next phase: review.

## Review
- PR #27 opened; diff self-reviewed (CSS-only, tests cover hook and controls). Visual check still optional Needs human.

## Release
- PR #27 merged 2026-12-31. No release-please/tags in this repo; release = GitHub Pages deploy on main.
- ci run: https://github.com/Instantiate-Sandbox/new-years-eve/actions/runs/52976290906 (success). Deploy run: .../runs/52976290925 (success). Tests 378 passing; coverage min 0.
- Optional Needs human: real-browser visual check of replay stacking.
- Retro: memory/replay-layering.md written; REQ-23 marked built (no REQ-26 file; #26 refines REQ-23).
