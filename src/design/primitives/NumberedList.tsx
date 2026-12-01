import type { CSSProperties, ReactNode } from 'react'

import { cssVars } from '@/lib/css-vars'
import { cx } from '@/lib/cx'

export type NumberedListSize = 'b22' | 't40'

type NumberedListProps = {
  items: ReactNode[]
  /** Columns on the 1440 frame; the list is always one column on the 390 frame. */
  columns?: number
  /** Rows per column; columns fill top to bottom. Defaults to an even split. */
  rows?: number
  size?: NumberedListSize
  /** Items fade up and their rules draw in as the list enters (on by default, as the reference). */
  reveal?: boolean
  className?: string
  style?: CSSProperties
}

/** Two-digit index: 01, 02 … */
export const pad2 = (n: number) => String(n).padStart(2, '0')

/**
 * Reveal delays: lists cascade row by row across the columns on the 1440 frame, and top to
 * bottom on the 390 frame (the reference's tagReveal, lines ~1740–1741).
 */
const cascade = (i: number, perColumn: number) => ({
  '--rdd': `${(i % perColumn) * 90 + Math.floor(i / perColumn) * 60}ms`,
  '--rdm': `${i * 90}ms`,
})

/** The reference's `.nl`: ruled items with a two-digit index. */
export function NumberedList({
  items,
  columns = 1,
  rows,
  size = 'b22',
  reveal = true,
  className,
  style,
}: NumberedListProps) {
  const perColumn = rows ?? Math.ceil(items.length / columns)
  return (
    <ul
      className={cx('nl', className)}
      style={cssVars({ '--c': columns, '--r': perColumn }, style)}
    >
      {items.map((item, i) => (
        <li
          key={i}
          className={reveal ? 'rv rl' : undefined}
          style={reveal ? cssVars(cascade(i, perColumn)) : undefined}
        >
          <span className="n" aria-hidden="true">
            {pad2(i + 1)}
          </span>
          <span className={cx('x', size)}>{item}</span>
        </li>
      ))}
    </ul>
  )
}
