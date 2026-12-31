export const DPR_CAP = 2;

/** Backing-store size for the full-screen canvas: the visual viewport (changes as the mobile address bar moves) times capped dpr. */
export function canvasSize(win: Window = window, dprCap = DPR_CAP): { w: number; h: number; dpr: number } {
  const vv = win.visualViewport;
  const dpr = Math.min(win.devicePixelRatio || 1, dprCap);
  // innerWidth/innerHeight track the layout viewport; the visual viewport is smaller while pinch-zoomed, so use the larger.
  const cssW = Math.max(win.innerWidth || 0, vv?.width ? Math.round(vv.width) : 0) || 800;
  const cssH = Math.max(win.innerHeight || 0, vv?.height ? Math.round(vv.height) : 0) || 600;
  return { w: Math.max(1, Math.round(cssW * dpr)), h: Math.max(1, Math.round(cssH * dpr)), dpr };
}
