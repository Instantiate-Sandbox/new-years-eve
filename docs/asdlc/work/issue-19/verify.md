# Verify: issue 19
- `pnpm install --frozen-lockfile`: ok · `pnpm lint`: ok · `pnpm test`: 317 passed · `pnpm build`: ok
- AC 1,2,7 (message, readable, zone line kept): countdown.test.tsx "hero countdown message (issue 19)"
- AC 3,4,5 (mobile top-pin, desktop unchanged, ticker/safe-area clearance): styles.test.ts "countdown mobile layout (issue 19)"
- AC 6: existing viewport matrix, passing.

## Needs human
- No browser here: check at 375px, 320px and landscape on a real phone that nothing overlaps and the card clears the top ticker (`--ticker-h: 2.75rem` is an estimate of the ticker height).
