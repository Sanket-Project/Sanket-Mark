import type { Variants } from 'framer-motion';

/**
 * Draw-on variants for SVG strokes (`initial="hidden"` → `animate`/`whileInView="shown"`).
 *
 * csstype ≥ 3.2 (pulled in by @types/react) declares a CSS `pathLength` property typed as a
 * string; framer-motion 11 intersects it with its numeric SVG `pathLength`, which collapses
 * inline `{ pathLength: 0 }` targets to `never`. Routing the targets through variant labels
 * keeps the one unavoidable cast in this file. Runtime behaviour is unaffected.
 */
export const DRAW_VARIANTS = {
  hidden: { pathLength: 0, opacity: 0 },
  shown: { pathLength: 1, opacity: 1 },
} as unknown as Variants;
