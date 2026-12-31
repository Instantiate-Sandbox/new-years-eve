# Verify: issue 10
Fresh run on branch asdlc/issue-10:
- install (frozen lockfile): exit 0
- lint (`tsc --noEmit`): exit 0
- test: 18 files, 258 tests passed, exit 0
- build: exit 0
- typecheck/coverage/e2e: null in repo.yaml (not run)

Acceptance: dimming, banner and audio removal covered by unit/CSS-assertion/axe tests (see progress.md).

## Not verified
- Layout/visual (mobile, tablet overlap, dim darkness, fades): no browser here. See "Needs human" in progress.md.
