# Verify: issue 5

Commands run on branch asdlc/issue-5: `pnpm lint` (tsc --noEmit) pass; `pnpm test` 153 passed; `pnpm build` pass. Largest SVG in `dist/assets` is 21.6 KB (limit 150 KB).

| AC | Evidence |
|---|---|
| 1 | `components/Stage.test.tsx` (all 8 phases, panel 1, overlays, SoundButton) |
| 2 | `content/panels.test.ts` (16 panels, 10 titles, 6 loved with Wikipedia links) |
| 3 | `content/panels.test.ts` backdrop checks (file exists, <150 KB, no script/external href, valid XML, layers); `<img>` in `Carousel.tsx` |
| 4 | `components/Carousel.test.tsx` navigation (buttons, keys, swipe, dots, wrap) |
| 5 | `Carousel.test.tsx` auto-advance (15 s fade, manual stops, pause/play) |
| 6 | `Carousel.test.tsx` reduced motion; `Fireworks.test.tsx` reduced; `engine.test.ts` reducedCap ≤ 40% |
| 7 | `Carousel.test.tsx` semantics + jest-axe; `a11y.test.tsx` axe per phase |
| 8 | `Stage.test.tsx` windows and boundaries; `engine.test.ts` intensity |
| 9 | `Fireworks.test.tsx` canvas identity and mid-show join |
| 10 | `engine.test.ts` particle cap (2500 and 1000) |
| 11 | `Fireworks.test.tsx` sound once per launch, none when off/reduced; `fireworks/sound.test.tsx` |
| 12 | `testmode/testmode.test.tsx` (`?test=NYE2026` opens; wrong values do not) |
| 13 | `styles.test.ts` CSS-source assertions |
| 14 | `styles.test.ts` contrast ratios |
| 15 | Full suite green. Replacements for removed code: Accordion → Carousel.test; ShowView → Fireworks.test + Stage.test; CodePrompt/TestModeButton → testmode.test; screens → panels.test |

Not verifiable here (no browser): visual quality of the SVG art, real responsive layout, fireworks performance, audible sound. See progress.md "Needs human".
