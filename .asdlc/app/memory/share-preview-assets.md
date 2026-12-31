# Share preview assets (OG image / video)

Fact: The share-card title/caption/alt live in one place, `scripts/og-shared.mjs` (`TITLE`, `CAPTION`, `ALT`). The PNG and MP4 are generated, committed artifacts: change the wording there, then run `pnpm assets:og` and commit `public/og-image.png` and `public/og-video.mp4`. Long titles need `fitText` so they fit the lower band.
Why: Tests check the committed PNG is byte-identical to `renderOgImage()` and the MP4 is faststart H.264, 1280x720, no audio, <= 9 s, <= 2 MB. A wording change without regenerating fails them.
How to apply: For any share-preview copy change, edit og-shared.mjs, regenerate, update REQ-9, keep the page `<title>` apostrophe identical (`'`).

# Worker capabilities

Fact: ffmpeg works in the worker, so `pnpm assets:og` can run there. Visual checks do not (no browser); rely on unit tests such as fitText.
Why: Saves time deciding whether asset regeneration needs a human.
How to apply: Regenerate assets in-worker; list only visual review under "Needs human" if needed.

# Delivery

Fact: This repo has no release-please or tag flow. Workflows are `ci` and `pages`; merging to main deploys through Pages. Autonomy `pr` means never merge or deploy yourself. Instantiate reviews, merges and releases.
Why: Feedback on issue 18 asked to merge and ship, which was out of scope for the run.
How to apply: Finish the review phase once the PR is open and self-reviewed. In the release phase, verify the `ci` and `pages` runs.
