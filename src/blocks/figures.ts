import { countable } from '@/motion/count-up'
import type { Stat } from '@/payload-types'

import type { BlockText } from './block-text'
import { statOf } from './content'

export type FigureData = {
  id?: string | null
  stat?: number | Stat | null
  value?: string | null
  label?: string | null
}

export type ResolvedFigure = { key: string; value: string; label: string; countUp: boolean }

/** A figure's value and label: from its Stat when it has one, otherwise as typed. */
export function resolveFigure(figure: FigureData, text: BlockText, i = 0): ResolvedFigure | null {
  const stat = statOf(figure.stat)
  const value = stat?.value ?? text(figure.value)
  if (!value) return null
  return {
    key: figure.id ?? String(i),
    value,
    label: text(figure.label) || stat?.label || '',
    countUp: stat ? (stat.countable ?? countable(value)) : countable(value),
  }
}
