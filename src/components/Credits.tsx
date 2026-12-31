import { tracks } from '../content/tracks';

export function Credits() {
  if (!tracks.length) return null;
  return (
    <p className="credits">
      Music:{' '}
      {tracks.map((t, i) => (
        <span key={t.id}>
          {i > 0 && '; '}
          <a href={t.sourceUrl} target="_blank" rel="noopener noreferrer">{t.title}</a> by {t.artist} ({t.licence})
        </span>
      ))}
    </p>
  );
}
