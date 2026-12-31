# Progress: issue 23

## Resume here
Clarify done (round 1 answered, all defaults accepted; REQ-23 status ready). Next phase: spec.

## Spec done
spec.md written (14 ACs). Next phase: plan. No Needs human.

## Plan done
plan.md written (5 tasks, TDD, inline strategy). Next phase: implement.
Needs human (non-blocking): real-device CPU check of 8x stepping (no browser in this worker).

## Implement done
All 5 plan tasks done and pushed (374 tests, lint, build green). Notes:
- `src/test/setup.ts` now marks the session as already replayed before each test, so existing suites are unchanged; replay tests reset it.
- Resting background is class `is-bg` on `.fireworks-dim` (opacity `--replay-bg-opacity: 0.9`), separate from `is-active`.
- `ReplayHint` ignores events from inside `.testmode` so the test panel's "Replay fireworks" button does not skip the replay it starts.
- `settling` state exists in the type but is unused (fade is internal to `Fireworks`).

## Needs human (non-blocking)
- Real-device CPU check of the 8x stepping and a visual check of the fade and 90% background (no browser in this worker).

## Verify done
lint, 374 tests and build green (see verify.md). Browser/CPU checks remain under Needs human (non-blocking). Next phase: review.

## Review done
Self-reviewed the diff inline (per feedback.md: no background agents). No blocking findings. PR opened from asdlc/issue-23. Needs human (non-blocking): real-device CPU and visual check of the replay.

## Release done
- PR #24 merged (2026-12-31). No release-please PR open; releases are the repo's Pages deploy.
- main ci: success https://github.com/Instantiate-Sandbox/new-years-eve/actions/runs/52972951695
- Deploy to GitHub Pages: success https://github.com/Instantiate-Sandbox/new-years-eve/actions/runs/52972951700
- 374 tests green (verify.md). Coverage: repo.yaml coverage command is null, min 0, so the threshold is trivially met.
- Needs human (non-blocking): real-device CPU and visual check of the replay.
