# Progress: issue 9
## Resume here
Clarify done: all round 1 answers accepted, qa.md READY. Next phase: spec.

## Spec phase
spec.md written. Open point for plan: Vite `base` is `/new-years-eve/` vs root-domain URL; check deployment.
## Resume here
Spec done. Next phase: plan.

## Plan phase
plan.md written (4 tasks). Needs human: confirm deployment origin (Pages base `/new-years-eve/` vs root domain tags); visual check of assets.
## Resume here
Plan done. Next phase: implement.

## Implement phase
All 4 plan tasks done. Tags, PNG (47 KB), MP4 (180 KB, 8 s, 1280x720), generators, tests (`src/og/og.test.ts`), README and CREDITS. lint, test, build green. `pnpm-workspace.yaml` added (`allowBuilds: ffmpeg-static`) so pnpm runs its binary download. Font: DejaVu Sans Bold bundled (no system fonts here).
I viewed the PNG: fireworks are fairly faint but legible; the MP4 was not viewed.

## Needs human
- Confirm the custom domain serves the site root; otherwise tags must use `/new-years-eve/og-*` (Pages base).
- Open og-image.png and og-video.mp4 and judge visual quality (video not viewable here).
## Resume here
Implement done. Next phase: verify.

## Verify phase
lint, test (164 pass) and build all green. verify.md written. Needs human items from the implement phase still stand: confirm the domain serves the site root, and check the PNG and MP4 visually.
## Resume here
Verify done. Next phase: review.

## Review phase
feedback.md applied: tags now use the Pages base `https://instantiate-sandbox.github.io/new-years-eve/` (index.html, SITE_ORIGIN, test, README). Feedback wins over the spec's custom-domain URL. Lint, test, build green. Domain-root "Needs human" item resolved. Still open: visual check of PNG/MP4.
## Resume here
Review: PR next.

## Release prep
Per feedback.md: rebased work onto current main as new branch `asdlc/issue-9-share-preview` (CREDITS.md conflict resolved: font + audio sections kept). Lint, test, build green on new base. Old branch asdlc/issue-9 and PR #11 replaced. Still open: visual check of PNG/MP4.
## Resume here
Release prep done: new PR open; merge is for a human (agents never push to main).

## Verify phase (re-run)
lint, test (269 pass), build green on current head. verify.md updated. Visual check of PNG/MP4 still needs a human.
## Resume here
Verify done. Next phase: review.

## Review phase (re-run)
PR #15 open against main, mergeable, CI green, branch pushed and clean. Merge is for a human. Still open: visual check of PNG/MP4.
## Resume here
Review done; awaiting human merge.

## Release phase
PR #15 merged 2026-12-31T12:26:10Z. Main checks green: ci run 52964351103, Deploy to GitHub Pages run 52964351122 (success). No release PR open; deploy is the Pages workflow (no tags). coverage.min is 0 and no coverage command is configured, so it is trivially met. Still open for a human: visual check of og-image.png and og-video.mp4.
## Resume here
Release done.
