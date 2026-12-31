# Music credits

Only tracks licensed **CC0** or **CC-BY** may be bundled. Every entry in `src/content/tracks.ts`
must be listed here with its title, artist, source URL and licence (a test fails otherwise).

No tracks are bundled yet. To add one:

1. Download a CC0 / CC-BY track (e.g. Free Music Archive, Incompetech, Pixabay) into `public/audio/`.
2. Add an entry to `src/content/tracks.ts`.
3. Add a line below in the form: `- "Title" by Artist: <source URL>: licence`.

## Tracks

_None yet._

## Fonts

- Plus Jakarta Sans (variable, latin and latin-ext subsets) by The Plus Jakarta Sans Project Authors,
  https://github.com/tokotype/PlusJakartaSans, licensed under the SIL Open Font License 1.1 (OFL).
  Self-hosted from `src/assets/fonts/`; the licence text is in `src/assets/fonts/OFL.txt`.

## Music

The show music is synthesised in the browser (`src/audio/music.ts`), so it has no licence to credit.
Bundled tracks are optional; if you add some to `src/content/tracks.ts`, they replace the synthesised score.
