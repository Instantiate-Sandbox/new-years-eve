# Verify: issue 26

Commands run fresh on branch asdlc/issue-26:
- `pnpm install --frozen-lockfile`: ok
- `pnpm lint` (tsc --noEmit): exit 0
- `pnpm test`: 26 files, 378 tests passed, 0 failed
- `pnpm build`: ok

Spec check: `--replay-bg-opacity` 0.35 (styles.css:118); `.stage[data-replay='done'] .carousel { z-index: 3 }` (styles.css:121); tests cover hook, live-show unchanged, a11y (jest-axe suites pass).

Not verified (no browser): real visual check. The lifted carousel has an opaque full-screen surface background, so the dim may be hidden behind it. See progress.md Needs human (optional, non-blocking).
