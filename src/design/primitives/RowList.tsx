import type { CSSProperties, ReactNode } from 'react'

import { cssVars } from '@/lib/css-vars'
import { cx } from '@/lib/cx'

import { pad2 } from './NumberedList'

export type Row = {
  title: ReactNode
  text?: ReactNode
  /** Extra content after the copy, such as a price scale (M2 diagrams). */
  attachment?: ReactNode
}

type RowListProps = {
  rows: Row[]
  /** Numbers each title 01, 02 … as the reference does for lists of more than one row. */
  numbered?: boolean
  headingLevel?: 'h2' | 'h3' | 'h4'
  /** Rows fade up one after another and their rules draw in (on by default, as the reference). */
  reveal?: boolean
  className?: string
  style?: CSSProperties
}

/** Sibling reveal delay: 80ms apart, capped at the ninth (the reference's tagReveal). */
export const revealDelay = (i: number) => `${Math.min(i, 8) * 80}ms`

/** The reference's `.rows`: title left, copy right, hairlines between. */
export function RowList({
  rows,
  numbered,
  headingLevel = 'h3',
  reveal = true,
  className,
  style,
}: RowListProps) {
  const Heading = headingLevel
  // A single row has no index (the reference's `.row.solo`).
  const solo = rows.length === 1
  const showIndex = numbered ?? !solo

  return (
    <div className={cx('rows', className)} style={style}>
      {rows.map((row, i) => (
        <div
          key={i}
          className={cx('row', solo && 'solo', reveal && 'rv rl')}
          style={reveal ? cssVars({ '--rd': revealDelay(i) }) : undefined}
        >
          <Heading className="b24">
            {showIndex ? (
              <span className="cap ix rix" aria-hidden="true">
                {pad2(i + 1)}
              </span>
            ) : null}
            {row.title}
          </Heading>
          {row.text ? <p className="b14 m">{row.text}</p> : null}
          {row.attachment}
        </div>
      ))}
    </div>
  )
}
