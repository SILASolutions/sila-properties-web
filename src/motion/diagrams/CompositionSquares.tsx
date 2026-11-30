import type { ReactNode } from 'react'

import { cssVars } from '@/lib/css-vars'
import { cx } from '@/lib/cx'

export type CompositionSegment = {
  label: string
  /** Counted from the list it describes (CLAUDE.md content rule 2). */
  count: number
}

type CompositionSquaresProps = {
  segments: CompositionSegment[]
  /** Shown above the squares (e.g. "12 services, three groups."). */
  children?: ReactNode
  className?: string
}

/** Joins a segment's label and count under its squares ("SOFT · 6"). */
const SEPARATOR = ' · '

/** How a list breaks down: one square per item, grouped (the reference's `[data-cmp]`). */
export function CompositionSquares({ segments, children, className }: CompositionSquaresProps) {
  const offsets = segments.reduce<number[]>(
    (acc, segment, i) => [...acc, (acc[i - 1] ?? 0) + (segments[i - 1]?.count ?? 0)],
    [],
  )
  return (
    <div className={cx('cmp', className)} data-fx="">
      {children}
      <div className="sq" aria-hidden="true">
        {segments.map((segment, s) => (
          <div key={s} className="seg">
            <div>
              {Array.from({ length: segment.count }, (_, i) => (
                <b key={i} style={cssVars({ '--d': `${(offsets[s]! + i) * 55}ms` })} />
              ))}
            </div>
            <span>{[segment.label, segment.count].join(SEPARATOR)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
