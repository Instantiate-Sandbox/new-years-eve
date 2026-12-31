# Audio and fireworks (canvas + Web Audio)

Fact: Canvas backing size must follow `resize`, `orientationchange`, `visualViewport` resize and tab visibility, not just mount. Stale size after rotation or address-bar change was the confirmed cause of squashed/cropped fireworks on phones.
Why: jsdom repro tests passed on old code for everything else; only this failed.
How to apply: Any canvas fix starts with a failing device-event test (`Fireworks.devices.test.tsx`) before changing code.

Fact: Sound uses one AudioContext created and `resume()`d inside the user's tap (choice stored in `nye.sound`); music and bangs share one timeline. No licensed tracks exist; `src/content/tracks.ts` is empty and music is synthesised.
Why: iOS Safari blocks audio without a gesture; empty tracks.ts was why "music never played".
How to apply: Don't add autoplay. For real music, add CC0/CC-BY files to tracks.ts and CREDITS.md.
