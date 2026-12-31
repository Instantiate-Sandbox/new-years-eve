# Verify: issue 14
Commands run on branch asdlc/issue-14 (all green):
- `pnpm install --frozen-lockfile`: ok
- `pnpm lint` (tsc --noEmit): pass
- `pnpm test`: 293 passed (293)
- `pnpm build`: ok

Not verifiable here: real-browser look and pacing on desktop/mobile (no browser in worker). See "Needs human" in progress.md.
