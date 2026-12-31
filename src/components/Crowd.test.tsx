import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Crowd } from './Crowd';

describe('Crowd', () => {
  it('is aria-hidden with no focusable children', () => {
    const { container } = render(<Crowd />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('a, button, input, [tabindex]')).toHaveLength(0);
  });
  it('renders at least 12 silhouettes', () => {
    const { container } = render(<Crowd />);
    expect(container.querySelectorAll('.crowd-person').length).toBeGreaterThanOrEqual(12);
  });
  it('varies silhouette heights', () => {
    const { container } = render(<Crowd />);
    const hs = new Set([...container.querySelectorAll('.crowd-person')].map((g) => g.getAttribute('data-height')));
    expect(hs.size).toBeGreaterThanOrEqual(3);
  });
  it('has at least one raised arm or phone', () => {
    const { container } = render(<Crowd />);
    expect(container.querySelector('[data-raised]')).not.toBeNull();
  });
});
