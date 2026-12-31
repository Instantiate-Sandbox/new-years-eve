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
