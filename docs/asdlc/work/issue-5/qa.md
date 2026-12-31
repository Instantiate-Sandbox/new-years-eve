## Context
- Existing site (REQ-2) is a single SVG/canvas Harbour scene driven by a time-phase machine in src/timeline.ts.
- Phases use the visitor's local time; family fireworks run 9pm for 3 min, midnight show runs 10 min.
- A test-mode (code prompt + panel) already exists for previewing phases.
- No image-generation model is available in the pipeline; Claude can author SVG/code but not raster art.
- Issue says "9am" for the subdued show; REQ-2 and the code use 9pm.

## Round 1 · 2026-12-31
Q1.1 [blocking] Should the subdued fireworks be at 9pm (as built, and "family fireworks" tradition) rather than 9am?
  Proposed default: 9pm; 9am is read as a typo for the family-friendly early show.

Q1.2 [blocking] How should "baked-in generated artwork" be produced, given Claude has no raster image model here?
  Proposed default: Claude authors rich, layered, hand-crafted SVG scene illustrations (gradients, filters, textures) committed as static asset files in the repo, rendered as images (not drawn at runtime on canvas). If you can supply raster images (e.g. from Midjourney or similar), drop them in src/assets and we use those instead.

Q1.3 [blocking] Time zone for the 9pm and midnight triggers: viewer local time or fixed Australia/Sydney (AEDT)?
  Proposed default: viewer local time (as built), with the existing test mode as the preview/override.

Q1.4 [blocking] Which scenes should get artwork, and how many carousel panels?
  Proposed default: one panel per existing time phase scene plus story panels: 8 panels total, each a full-screen Australian 2026/loved-Australia story with its own backdrop (e.g. Sydney Harbour, Uluru, Great Barrier Reef, Bondi, outback night sky, Melbourne laneways, Tasmania, bushland wildlife).

Q1.5 [blocking] "Positive events from 2026" can't be verified reliably (my knowledge is limited). May the stories be timeless Australian favourites, with only sourced 2026 items included?
  Proposed default: yes; use well-documented loved-Australia facts, each with a Wikipedia source link, and include 2026 events only where a source can be cited.

Q1.6 [nice-to-know] Should fireworks and carousel coexist with the existing countdown/greeting overlays and music?
  Proposed default: yes; carousel replaces the single scene as the main stage, countdown and greeting overlays stay on top, existing audio unchanged.

Q1.7 [nice-to-know] Carousel behaviour: loop endlessly, auto-advance?
  Proposed default: loop, no auto-advance; arrows, swipe, and keyboard left/right; reduced-motion switches to a fade and fewer particles.

## Answers
Q1.1: 9pm; 9am is read as a typo for the family-friendly early show. (proposed default accepted)
Q1.2: Claude authors rich, layered, hand-crafted SVG scene illustrations (gradients, filters, textures) committed as static asset files in the repo, rendered as images (not drawn at runtime on canvas). If you can supply raster images and then overlay with canvas fireworks graphics - not cheap fireworks fully fledged with Fireworks animations and timed fireworks sounds if they are available to play.
Q1.3: viewer local time (as built), with the existing test mode as the preview/override. (proposed default accepted)
Q1.4: one panel per existing time phase scene plus story panels: 8 panels total, each a full-screen Australian 2026/loved-Australia story with its own backdrop (e.g. Sydney Harbour, Uluru, Great Barrier Reef, Bondi, outback night sky, Melbourne laneways, Tasmania, bushland wildlife). (proposed default accepted)
Q1.5: Use the following 


1. Gout Gout Shatters the 200m World Junior Record

In April at the 2026 Australian Athletics Championships in Sydney, Queensland sprint sensation Gout Gout electrified the crowd by winning the Men’s 200m final in a blistering 19.67 seconds. The run broke both the Australian national record and the World Junior Record, cementing his status as one of global track and field's brightest stars.

2. A Teenager’s Heroic Four-Hour Ocean Swim

Young Australian Austin Appelbee made international headlines for an extraordinary act of endurance and bravery. After his mother, brother, and sister became stranded in rough ocean waters, Appelbee swam continuously for four hours through heavy seas to reach safety and raise the alarm, saving his family's lives.

3. Australia Wins the 2026 Women’s T20 World Cup

Australia’s women's cricket team added more silverware to their trophy cabinet in July, clinching the 2026 Women’s T20 World Cup. The squad delivered a dominant performance to defeat arch-rivals England in the final, reinforcing their dynasty on the world stage.

4. The Socceroos’ Thrilling FIFA World Cup Run

Competing in the expanded 48-team FIFA World Cup across North America, the Socceroos captured the imagination of fans back home. The team reached the Round of 32, sparking massive celebrations across Australia when they scored against Egypt in front of a roaring crowd at Dallas Stadium.

5. Signing of the Australia–European Union Free Trade Agreement

In March, after eight years of complex negotiations, Australia and the European Union officially signed a landmark Free Trade Agreement. The deal opened up major new export markets for Australian businesses and farmers while strengthening economic ties between Australia and Europe.

6. Brisbane Lions Claim the AFL Premiership in a Thriller

Footy fans were treated to one of the closest deciders in recent memory at the Melbourne Cricket Ground in September. The Brisbane Lions held off a fierce challenge from the Fremantle Dockers to win the 2026 AFL Grand Final by just 7 points, lifting the premiership cup in front of a packed house.

7. Sydney Roosters Edge Out the Knights in a One-Point NRL Classic

Just over a week after the AFL thriller, rugby league delivered an equally dramatic finish. In the 2026 NRL Grand Final, the Sydney Roosters narrowly defeated the Newcastle Knights 19–18, securing victory by a single point in a nail-biting clash.

8. Baz Luhrmann’s EPiC: Elvis Presley in Concert Hits Cinemas

Visionary Australian director Baz Luhrmann returned to the big screen in February with EPiC: Elvis Presley in Concert, an IMAX documentary assembled from 59 hours of long-lost 35mm and 8mm concert reels found in Warner Bros. vaults. Following its Sydney premiere, the film earned widespread critical acclaim and became a global theatrical hit.

9. Record-Breaking Tourism Across Sydney and Tasmania

Australia’s tourism sector hit historic highs in 2026. Sydney reinforced its status as a premier global destination after welcoming 68 million visitors in the 12 months leading up to June, while Tasmania shattered winter tourism records as record numbers of travellers flocked south for festivals like Dark Mofo.

10. Major Pacific Partnerships Strengthened

Australia deepened its regional ties across the Pacific through two significant diplomatic milestones in mid-2026. In June, Australia and Vanuatu signed the Nakamal Agreement in Canberra to boost climate resilience, infrastructure, and security cooperation, followed closely in July by new bilateral defence and economic treaties signed with Fiji in Suva.

AND you may also use well-documented loved-Australia facts, each with a Wikipedia source link, and include 2026 events only where a source can be cited.
Q1.6: yes; carousel replaces the single scene as the main stage, countdown and greeting overlays stay on top, existing audio unchanged.

Also make the test mode more discrete ... maybe allow me to specify ?test=NYE2026 in the URL instead of graphically in the browser which then brings up the timeline panel etc
Q1.7: loop, auto-advance every 15 second with auto fade in and out unless human manually arrows, swipe, and keyboard left/right; reduced-motion switches to a fade and fewer particles.

## Resolutions (clarify, for spec)
- Panels: the 10 supplied 2026 stories each get a full-screen SVG backdrop panel, plus loved-Australia panels (each with a Wikipedia source link) as needed; count is a spec decision, not 8 fixed. Supplied stories are user-provided content; no further verification claimed.
- Artwork: hand-authored layered SVG assets (no raster supplied). Fireworks: full canvas animation overlaid on the artwork, with timed firework sounds where audio assets are available (spec to check licensing/sourcing; otherwise synthesised via WebAudio).
- Carousel auto-advances every 15 s with crossfade; any manual arrow/swipe/key input stops auto-advance. Loops. Reduced motion: fade only, fewer particles.
- Test mode: opened via URL `?test=NYE2026` (no visible entry control); then shows the timeline panel.

READY
