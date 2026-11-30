import type { CSSProperties } from 'react'

import { cssVars } from '@/lib/css-vars'
import { cx } from '@/lib/cx'

import { hash } from './halftone/util'

type CountedSquaresProps = {
  /** How many squares in all. */
  count: number
  /** How many are filled; the rest are drawn faint. Defaults to all. */
  filled?: number
  /** Columns on the 1440 frame, and optionally on the 390 frame. */
  columns?: number
  columnsMobile?: number
  /** Marks the last filled square in orange. */
  accent?: boolean
  className?: string
  style?: CSSProperties
}

/**
 * A figure drawn as the number of squares it stands for (the reference's `glyph()`, lines
 * ~1666–1667): squares pop in, in a hashed order, once in view. A server component; the page's
 * RevealObserver adds `.in`. Decorative: the figure itself carries the meaning.
 */
export function CountedSquares({
  count,
  filled = count,
  columns = 20,
  columnsMobile,
  accent = false,
  className,
  style,
}: CountedSquaresProps) {
  return (
    <span
      className={cx('gl', className)}
      data-fx=""
      aria-hidden="true"
      style={cssVars({ '--c': columns, '--cm': columnsMobile }, style)}
    >
      {Array.from({ length: count }, (_, i) => {
        const delay = ((i / count) * 1100 + hash(i, 7) * 180) | 0
        const kind = i >= filled ? 'x' : accent && i === filled - 1 ? 'o' : undefined
        return <b key={i} className={kind} style={{ transitionDelay: `${delay}ms` }} />
      })}
    </span>
  )
}
