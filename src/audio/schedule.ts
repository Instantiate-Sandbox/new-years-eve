import { tracks as defaultTracks, type Track } from '../content/tracks';

/**
 * Chooses the track for a point in a show. The `indigenous` playlist is only used in the middle
 * third of the midnight show. `skip` rotates within the same pool ("next").
 */
export function pickTrack(
  show: 'family' | 'midnight',
  offsetMs: number,
  showLength: number,
  list: Track[] = defaultTracks,
  skip = 0,
): Track | null {
  let pool: Track[];
  let slot: number;
  if (show === 'family') {
    pool = list.filter((t) => t.playlist === 'family');
  } else {
    const inMiddle = offsetMs >= showLength / 3 && offsetMs < (showLength * 2) / 3;
    const ind = list.filter((t) => t.playlist === 'indigenous');
    pool = inMiddle && ind.length ? ind : list.filter((t) => t.playlist === 'midnight');
  }
  if (!pool.length) return null;
  slot = Math.floor((Math.max(0, offsetMs) / showLength) * pool.length);
  return pool[(slot + skip) % pool.length];
}
