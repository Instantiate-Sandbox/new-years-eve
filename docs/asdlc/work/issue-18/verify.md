# Verify: issue 18
- install (frozen lockfile): ok
- lint (tsc --noEmit): pass
- test: 306/306 pass
- build: pass
- typecheck, coverage, e2e: not configured in repo.yaml
- Browser/visual check of text fit not possible in worker; covered by unit tests (fitText).
