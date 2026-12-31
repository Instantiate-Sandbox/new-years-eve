## Context
- Repo is empty apart from README; no brand assets, APP.md or repo.yaml exist yet.
- Static React + Vite SPA on GitHub Pages; no backend, so all time logic is client-side.
- Today is 31 Dec 2026, so the time is tight and the 2026 news items must be real, checkable facts.
- Audio must be openly licensed (CC0 / CC-BY) and bundled or linked from a stable source.

## Round 1 · 2026-12-31
Q1.1 [blocking] Which time zone drives the timeline (9pm show, midnight, 2 Jan cutover)?
  Proposed default: Australia/Sydney (AEDT, UTC+11) for everyone, so all visitors see the same show at Sydney's times.

Q1.2 [blocking] Is the 2 Jan "Have a wonderful and safe 2027!" page switched on at 00:00 AEDT on 2 Jan?
  Proposed default: Yes, 00:00 AEDT 2 Jan. From 00:00 to 01:00 on 1 Jan the "Happy New Year" screen shows once the fireworks end, and it stays until 2 Jan.

Q1.3 [blocking] What are the Instantiate brand colours, logo and fonts, and where do the files live?
  Proposed default: No assets are supplied. I'll use a dark navy/indigo palette with a bright accent and a clean sans-serif, and a text wordmark "Instantiate" as the logo. A real logo can be swapped in later at one path (src/assets/logo.svg).

Q1.4 [blocking] What should the 10 screen images be?
  Proposed default: Original generative art made in code (SVG/CSS/canvas gradients, shapes and Australian motifs like wattle, Southern Cross, reef, outback). No photos, so there are no licensing risks.

Q1.5 [blocking] Which 2026 achievements, thank-yous and positive news should the 10 screens cover? I can't verify 2026 events from here.
  Proposed default: I'll write 10 screens of safe, general Australian themes (e.g. First Nations culture, science and reef recovery, sport, volunteers and emergency crews, the arts) with a few thank-yous to groups and well-known legends. Each screen has no specific unverified 2026 claims, and the copy sits in one file (src/content/screens.ts) for you to edit with real news.

Q1.6 [blocking] Where does the music come from?
  Proposed default: Bundle a few CC0 / CC-BY upbeat dance/disco tracks (e.g. from Free Music Archive, Pixabay-style CC0 or Incompetech), with credits in the page footer and a CREDITS file. An Indigenous-flavoured segment uses a CC0 didgeridoo/clapsticks-style track. Browsers block autoplay, so a "tap to start sound" button is shown, and the show also runs silent.

Q1.7 [nice-to-know] What is the secret test-mode code, and where is the icon?
  Proposed default: Code "NYE2026", opened by a small clock icon in the bottom-left corner. It shows a slider and presets to simulate any time from 31 Dec 12:00 to 1 Jan 01:00 AEDT. The code sits in the client bundle, so it is a convenience lock and not real security.

## Answers
Q1.1: Use the timezone in the user's browser.
Q1.2: Yes, 00:00 (user browser timezone) 2 Jan. From 00:00 to 01:00 on 1 Jan the "Happy New Year" screen shows once the fireworks end, and it stays until 2 Jan. Again user browser timezone.
Q1.3: No assets are supplied. I'll use a dark navy/indigo palette with a bright accent and a clean sans-serif, and a text wordmark "Instantiate" as the logo. A real logo can be swapped in later at one path (src/assets/logo.svg). Pull the assets from instantiate.com.au if possible
Q1.4: Original generative art made in code (SVG/CSS/canvas gradients, shapes and Australian motifs like wattle, Southern Cross, reef, outback). No photos, so there are no licensing risks. (proposed default accepted)
Q1.5: I'll write 10 screens of safe, general Australian themes (e.g. First Nations culture, science and reef recovery, sport, volunteers and emergency crews, the arts) with a few thank-yous to groups and well-known legends. Each screen has no specific unverified 2026 claims, and the copy sits in one file (src/content/screens.ts) for you to edit with real news. (proposed default accepted)
Q1.6: Bundle a few CC0 / CC-BY upbeat dance/disco tracks (e.g. from Free Music Archive, Pixabay-style CC0 or Incompetech), with credits in the page footer and a CREDITS file. An Indigenous-flavoured segment uses a CC0 didgeridoo/clapsticks-style track. Browsers block autoplay, so a "tap to start sound" button is shown, and the show also runs silent. Also add a little music player in the bottom right showing what is playing.
Q1.7: Code "NYE2026", opened by a small clock icon in the bottom-left corner. It shows a slider and presets to simulate any time from 31 Dec 12:00 to 1 Jan 01:00 AEDT. The code sits in the client bundle, so it is a convenience lock and not real security. (proposed default accepted)

## Decisions
- Times use the visitor browser time zone. Q1.3: try fetching assets from instantiate.com.au during implementation; fall back to the text wordmark.

READY
