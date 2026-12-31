# Progress: issue 14

## Resume here
Phase intake complete. Next: clarify (asdlc:clarify). Open questions: crowd style (generic vs Aussie-themed), fireworks tech (canvas vs existing impl), speed targets.
- clarify complete: all round 1 answered, READY
- spec complete: spec.md written (15 ACs). Next: plan.
- plan complete: plan.md written (5 tasks). Next: implement.
- implement complete: tasks 1-5 done. `pnpm lint`, `pnpm test` (293 pass), `pnpm build` all green.
- Notable fix: GRAVITY was ~600x too strong (cause of the top-to-bottom streaks); now 3e-8 per ms^2.
- Carousel controls (z4) sit under the canvas (z4, later in DOM) but the canvas is pointer-events:none, so clicks pass through.

- verify complete: lint, test (293), build green; see verify.md.

## Needs human
- Eyeball the show on desktop and mobile (no browser in the worker): pacing, shell tail look, crowd size vs banner/plug bar.

- review complete: PR opened.

- release complete: PR #16 merged; main ci success (run 52964781466); Pages deploy success (https://github.com/Instantiate-Sandbox/new-years-eve/actions/runs/52964781396). No tags/release-please in this repo. Tests 293 pass; coverage min 0 (no coverage command configured).
- learn complete: memory notes written, REQ-14 marked built.
