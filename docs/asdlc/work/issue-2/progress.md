# Progress: issue 2
- [x] intake: issue rewritten, REQ-2 drafted, labels updated (asdlc:clarify)

## Resume here
Phase: clarify. Next: batch open questions (time zone, brand assets, images, music, secret code, 2 Jan cutover) per asdlc:clarify.
Note: no .asdlc/app/APP.md or .asdlc/repo.yaml exists yet in this repo.
- [x] spec: spec.md written (asdlc:spec). Times use the visitor's browser local time (per Q1.1/Q1.2).

## Needs human
- instantiate.com.au is blocked by this worker's proxy (403): real logo/colours not pulled. Placeholder wordmark/palette used; supply assets or allow the domain.
- Music may not be downloadable here; if not, supply CC0/CC-BY tracks in public/audio/ and tracks.ts.
- Pages must be set to deploy from "GitHub Actions" in repo settings.

- [x] plan: plan.md written (11 tasks).
- Needs human (visual): fireworks/art/harbour looks can't be checked without a browser.

## Resume here
Implement complete (Tasks 1–11). Next phase: verify/review.

## Implement ledger
- Task 1 done (scaffold). Ruling: pnpm-lock committed; packageManager pnpm@12.30.1.
- Ruling: push rejected for `.github/workflows/pages.yml` (GitHub App lacks `workflows` permission). Workflow kept at `deploy/pages.yml`; a person must move it to `.github/workflows/pages.yml`.

## Needs human
- Tasks 2–5 done. Ruling: `createEngine(script)` takes the launch script as an argument (plan's no-arg signature couldn't know the script).
- Tasks 6–7 done (show view, phase views, routing). Ruling: App = ClockProvider + exported AppView; routing tests use fake system time.
- Task 8 done. Music hosts (incompetech, FMA, archive.org) unreachable from this worker, so `tracks: []`; tests use fixtures. Sound button/player stay hidden until tracks exist.
- Needs human: add CC0/CC-BY tracks to `public/audio/`, `src/content/tracks.ts` and `CREDITS.md` (see README / CREDITS.md).
- Tasks 9–10 done. Ruling: midnight show is exactly 10 min, so the spec's "00:10" preset (end boundary, exclusive) lands on the Happy New Year screen; test uses 00:05 for the midnight view. Change MIDNIGHT_SHOW_MS if a longer show is wanted.
- Task 11 done: README, verify.md written. Final independent review left to the review phase.

- [x] verify: re-ran lint, test (67 passed), build on this branch; all green. verify.md current. Remaining items are under Needs human above.

## Resume here
Verify complete. Next phase: review.
- Feedback applied: deploy/pages.yml deleted (person added .github/workflows/pages.yml; Pages set to Actions, so that Needs-human item is resolved). Music tracks stay empty by decision.
- review: inline foreground review of the diff (timeline, clock, engine, show view, test mode) found no blocking issues. Remaining Needs human: brand assets, visual check of the show (no browser here).
