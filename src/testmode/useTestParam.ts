export const TEST_PARAM_VALUE = 'NYE2026';

/** True only when the URL has exactly `?test=NYE2026`. */
export function useTestParam(search?: string): boolean {
  const s = search ?? (typeof window === 'undefined' ? '' : window.location.search);
  const v = new URLSearchParams(s).getAll('test');
  return v.length === 1 && v[0] === TEST_PARAM_VALUE;
}
