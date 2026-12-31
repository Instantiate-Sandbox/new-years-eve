/** Darkens the page behind the fireworks. Always mounted so the opacity can fade out. */
export function DimOverlay({ active }: { active: boolean }) {
  return <div className={'fireworks-dim' + (active ? ' is-active' : '')} aria-hidden="true" />;
}
