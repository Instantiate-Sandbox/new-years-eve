# Progress: issue 19 (countdown overlap on mobile)

## Resume here
Intake done: issue rewritten, type feature, repo new-years-eve. Next phase: clarify (or spec if no open questions).
Open question for clarify: should the "stick around for the fireworks" text show always or only before midnight?

## Spec phase · 2026-12-31
spec.md written. Resume here: plan phase.

## Plan phase · 2026-12-31
plan.md written (3 tasks). Resume here: implement phase, Task 1.
Note: the fixed `.ticker` is at the top (z 5), so the plan adds a `--ticker-h` offset so the card clears it.

## Implement phase · 2026-12-31
Tasks 1-3 done; all checks pass; verify.md written. Real-device check listed under Needs human in verify.md.

## Verify phase · 2026-12-31
Re-ran install, lint, test (317 passed), build: all ok. verify.md current. Resume here: review phase (open PR).

## Review phase · 2026-12-31
Self-reviewed the diff (small: CSS, one `<p>`, tests) against spec ACs; no issues found. PR opened. Needs human: real-phone layout check (see verify.md).

## Release phase · 2026-12-31
- PR #20 merged (2026-12-31T12:51Z). No release PR or tags in this repo; release = GitHub Pages deploy.
- main ci: success (run 52967924610). coverage.min = 0, so the threshold is met.
- Deploy to GitHub Pages: success, https://github.com/Instantiate-Sandbox/new-years-eve/actions/runs/52967924602
- Still open from verify.md: real-phone layout check (human).

## Learn phase · 2026-12-31
Memory PR #21 (asdlc:memory) opened with 3 lessons. No REQ file exists for issue 19, so none marked built.
