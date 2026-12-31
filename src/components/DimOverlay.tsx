/** Darkens the page behind the fireworks. Always mounted so the opacity can fade out.
 *  `level="bg"` is the resting dim after the replay (opacity `--replay-bg-opacity`). */
export function DimOverlay({ active, level = 'full' }: { active: boolean; level?: 'full' | 'bg' }) {
  const cls = level === 'bg' ? ' is-bg' : active ? ' is-active' : '';
  return <div className={'fireworks-dim' + cls} aria-hidden="true" />;
}
