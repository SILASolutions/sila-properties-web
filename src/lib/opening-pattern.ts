import type { PatternId } from '@/motion/halftone/field'
import type { Page } from '@/payload-types'

type Blockish = { blockType?: string; pattern?: unknown }

const asPattern = (value: unknown): PatternId | null => {
  const n = Number(value)
  return value != null && value !== '' && Number.isInteger(n) && n >= 0 && n <= 3
    ? (n as PatternId)
    : null
}

/** The first halftone pattern a page opens with: its first block's that has one. */
export function openingPattern(layout: Page['layout'] | null | undefined): PatternId | null {
  for (const block of (layout ?? []) as Blockish[]) {
    const own = asPattern(block.pattern)
    if (own !== null) return own
  }
  return null
}
