## Context
- Issue #7 was raised by `instantiate-build`, not a trusted login. Only `shaundomingo` can confirm it.
- The issue is detailed: six changes in priority order, each with acceptance criteria and a brand spec.
- Fireworks (item 1) need a root-cause investigation before any fix. That happens in spec/implement.
- Code lives in src/ (fireworks, clock, testmode, audio, timeline.ts). Existing test mode is `?test=NYE2026`.
- No browser is available in this worker, so viewport checks will be jsdom component tests at phone, tablet and desktop widths.

## Round 1 · 2026-12-31
Q1.1 [blocking] Do you confirm the six changes and their priority order as written in issue #7?
  Proposed default: Yes. Build all six in the stated order, in one PR.

Q1.2 [blocking] The family show is 21:00:00-21:03:00 and the midnight show 00:00:00-00:10:00, both in the visitor's local time. Should the midnight show on 1 January be the one that plays after the countdown, with no separate date check?
  Proposed default: Yes. Both shows follow the device clock and time zone. Show dates stay as they are today.

Q1.3 [nice-to-know] Plus Jakarta Sans: self-host the font files in the bundle, or load from Google Fonts?
  Proposed default: Self-host (bundled with the app, OFL licence). No third-party request and it works offline.

Q1.4 [nice-to-know] At 4x and 8x, should sound be skipped or sped up?
  Proposed default: Skip sound above 2x. Music and bangs never play out of step with the picture.

Q1.5 [nice-to-know] Browser checks are not possible in this worker. Is jsdom tests at phone, tablet and desktop widths acceptable, with a manual browser check left to you?
  Proposed default: Yes. I will list the manual checks under "Needs human" in the PR.

## Answers
Q1.1: Yes. Build all six in the stated order, in one PR. (proposed default accepted)
Q1.2: Yes. Both shows follow the device clock and time zone. Show dates stay as they are today. But the 9pm show is meant to be 9pm-9:05pm. Ensure there is a big countdown clock on the site from 11:30pm. I'll post on Social Media from 11:30pm.
Q1.3: Self-host (bundled with the app, OFL licence). No third-party request and it works offline. (proposed default accepted)
Q1.4: Skip sound above 2x. Music and bangs never play out of step with the picture. Also the music didn't seem to be working / played.
Q1.5: Yes. I will list the manual checks under "Needs human" in the PR. (proposed default accepted)

## Decisions from answers (for spec)
- Family show runs 21:00:00-21:05:00 (not 21:03 as in the issue). Midnight show stays 00:00:00-00:10:00.
- Big countdown clock must be visible on the site from 23:30 local time (shaundomingo posts on social media from then).
- Sound is skipped above 2x. Music reportedly did not play: root-cause it in spec/implement (autoplay policy, asset path, audio wiring) alongside the fireworks investigation.

READY
