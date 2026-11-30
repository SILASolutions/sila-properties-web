import type { PatternId } from '@/motion/halftone/field'
import type { Page } from '@/payload-types'

type Blockish = { blockType?: string; pattern?: unknown; panels?: unknown }

/**
 * Opening blocks with no pattern field of their own, which the reference still gives one: the
 * sites-grid home (its ROUTE_PAT["home-c"]).
 */
const BLOCK_PATTERNS: Record<string, PatternId> = { heroSitesGrid: 2 }

const asPattern = (value: unknown): PatternId | null => {
  const n = Number(value)
  return value != null && value !== '' && Number.isInteger(n) && n >= 0 && n <= 3
    ? (n as PatternId)
    : null
}

/** The first halftone pattern a page opens with: its hero's, or its story intro's. */
export function openingPattern(layout: Page['layout'] | null | undefined): PatternId | null {
  for (const block of (layout ?? []) as Blockish[]) {
    const own = asPattern(block.pattern) ?? BLOCK_PATTERNS[block.blockType ?? ''] ?? null
    if (own !== null) return own
    if (Array.isArray(block.panels))
      for (const panel of block.panels as Blockish[]) {
        const inner = asPattern(panel.pattern)
        if (inner !== null) return inner
      }
  }
  return null
}
