/**
 * SANKET palette — four colours, used everywhere (CSS, SVG, canvas, WebGL).
 * Lines, surfaces and hovers are tints of these four, never new hues.
 */
export const palette = {
  /** Warm off-white page background. */
  paper: '#F5F3EE',
  /** Near-black for text, dark surfaces and primary data. */
  ink: '#15181D',
  /** Muted grey for secondary text, baselines and quiet marks. */
  stone: '#63676F',
  /** The single brand accent: forecasts, links, active states. */
  accent: '#0F6B5F',
} as const;

/** `rgba()` string for one of the palette colours at a given alpha. */
export function tint(color: keyof typeof palette, alpha: number): string {
  const hex = palette[color].slice(1);
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}
