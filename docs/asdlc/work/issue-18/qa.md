## Context
- Title is defined once in scripts/og-shared.mjs (TITLE, CAPTION, ALT) and drives the PNG and MP4 generators; both public/og-image.png and public/og-video.mp4 must be regenerated.
- index.html has og:title, twitter:title and the og/twitter image alt text saying "Happy New Year from Sydney Harbour".
- src/og/og.test.ts asserts the old wording and will be updated.
- The artwork (Opera House and harbour fireworks scene) is not mentioned in the request, so it would stay.

## Round 1 · 2026-12-31
Q1.1 [blocking] Which exact wording: "Happy New Years eve from Sydney, Australia!" as typed, or "Happy New Year's Eve from Sydney, Australia!"?
  Proposed default: "Happy New Year's Eve from Sydney, Australia!" (correct grammar, matches the site title "New Year's Eve").

Q1.2 [nice-to-know] Should the in-image caption ("Happy New Year, and may all your resolutions come through") change too?
  Proposed default: Change it to "Happy New Year's Eve, and may all your resolutions come through" so the image doesn't contradict the title.

Q1.3 [nice-to-know] Should the image alt text keep describing the harbour scene?
  Proposed default: Yes: "Fireworks over Sydney Harbour and the Opera House at night, with the words Happy New Year's Eve from Sydney, Australia!". The scene stays; only the words change.

Q1.4 [nice-to-know] Keep the title on one line in the image, given it's longer?
  Proposed default: Wrap to two lines or shrink the font as needed, so nothing is clipped at 1200x630 and 1280x720.

## Answers
Q1.1: "Happy New Year's Eve from Sydney, Australia!" (correct grammar, matches the site title "New Year's Eve"). (proposed default accepted)
Q1.2: Change it to "Happy New Year's Eve, and may all your resolutions come through" so the image doesn't contradict the title. (proposed default accepted)
Q1.3: Yes: "Fireworks over Sydney Harbour and the Opera House at night, with the words Happy New Year's Eve from Sydney, Australia!". The scene stays; only the words change. (proposed default accepted)
Q1.4: Wrap to two lines or shrink the font as needed, so nothing is clipped at 1200x630 and 1280x720. (proposed default accepted)

READY
