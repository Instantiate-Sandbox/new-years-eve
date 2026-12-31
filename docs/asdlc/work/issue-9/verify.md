# Verify: issue 9

Commands run fresh in this phase (from `.asdlc/repo.yaml`):

| Command | Result |
|---|---|
| `pnpm install --frozen-lockfile` | exit 0 |
| `pnpm lint` (tsc --noEmit) | exit 0 |
| `pnpm test` | 15 files, 164 tests passed, 0 failed |
| `pnpm build` | exit 0; `dist/og-image.png` and `dist/og-video.mp4` present |

typecheck, coverage and e2e are null in repo.yaml (not run).

## Acceptance criteria
- AC1-4: tags present in `index.html` (checked by grep and by `src/og/og.test.ts`).
- AC5-6: asset header and MP4 box tests pass (PNG 1200x630, 44 KB; MP4 184 KB).
- AC7: build output contains both assets.
- AC8-9: script helper tests (deterministic render, caption constant) pass.
- AC10: existing tests, lint and build pass.

## Not verified here
- Visual quality of PNG and MP4. The video was never viewed.
- Whether the custom domain serves the site root. Tags use `https://new-years-eve.instantiate.app/`, while Vite `base` is `/new-years-eve/`.

## Re-verify (current branch head)
lint, test (269 pass) and build all green. Share tags, PNG/MP4 assets and og tests present. Still open (Needs human): visual check of PNG/MP4.
