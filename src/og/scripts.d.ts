declare module '*/og-shared.mjs' {
  export const SITE_ORIGIN: string;
  export const TITLE: string;
  export const DESCRIPTION: string;
  export const CAPTION: string;
  export const ALT: string;
  export const PALETTE: Record<string, string>;
  export function measureTextWidth(text: string, fontSize: number): number;
  export function fitText(text: string, opts: { maxWidth: number; fontSize: number; minFontSize?: number; maxLines?: number }): { lines: string[]; fontSize: number };
  export function mulberry32(seed: number): () => number;
  export function sceneSvg(o: { width: number; height: number; t: number; caption?: string; captionOpacity?: number; withTitle: boolean }): string;
  export function rasterise(svg: string, width: number): Buffer;
  export function requireTool(name: string, loader: () => Promise<unknown>): Promise<unknown>;
}
declare module '*/make-og-image.mjs' {
  export function renderOgImage(): Promise<Buffer>;
}
declare module '*/make-og-video.mjs' {
  export const VIDEO: { fps: number; seconds: number; width: number; height: number };
  export function captionOpacity(t: number): number;
  export function renderVideo(outPath: string): Promise<void>;
}
