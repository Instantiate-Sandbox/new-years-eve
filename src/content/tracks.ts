export type Track = {
  id: string;
  title: string;
  artist: string;
  src: string;
  licence: 'CC0' | 'CC-BY';
  attribution: string;
  sourceUrl: string;
  playlist: 'family' | 'midnight' | 'indigenous';
};

/**
 * Bundled music. Only CC0 / CC-BY tracks, and every entry MUST also be listed in CREDITS.md
 * (a test enforces this). Files live in public/audio/ and `src` is relative to the site base.
 * Empty until a person adds licensed tracks, see README.
 */
export const tracks: Track[] = [];
