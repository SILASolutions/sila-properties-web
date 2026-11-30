import {
  Children,
  cloneElement,
  type CSSProperties,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from 'react'

import { cssVars } from '@/lib/css-vars'
import { cx } from '@/lib/cx'
import { countable } from '@/motion/count-up'

import { revealDelay } from './RowList'

export type FigureSize = 'f120' | 'f104' | 'f92' | 'f96' | 'f64'

type FigureItemProps = {
  /** The figure, resolved from a Stat (CLAUDE.md content rule 2). */
  value: string
  label: ReactNode
  size?: FigureSize
  /**
   * Counts up from zero when revealed. Defaults to the reference's rule: figures with digits
   * that aren't a range or a year. Stats can switch it off (their `countable` flag, M4).
   */
  countUp?: boolean
  /** Fades up with its rule drawing in (on by default, as the reference). */
  reveal?: boolean
  /** Position among its siblings, for the reveal delay; FigureGrid sets it. */
  index?: number
  /** Extra classes on the number, e.g. the reference's `mf40` (40 frame px on phones). */
  valueClassName?: string
  /** Extra content under the label, such as a meter (M2 diagrams). */
  children?: ReactNode
  className?: string
}

const sizeClass = (size: FigureSize) => (size === 'f92' ? 'f104 f92' : size)

/** One figure: a rule, the number, and its label (the reference's `.fg`). */
export function FigureItem({
  value,
  label,
  size = 'f96',
  countUp,
  reveal = true,
  index = 0,
  valueClassName,
  children,
  className,
}: FigureItemProps) {
  const counts = countUp ?? countable(value)
  return (
    <div
      className={cx('fg', reveal && 'rv rl', className)}
      style={reveal ? cssVars({ '--rd': revealDelay(index) }) : undefined}
    >
      <p className={cx(sizeClass(size), valueClassName)} data-cu={counts ? '' : undefined}>
        {value}
      </p>
      <p className="l b14 m">{label}</p>
      {children}
    </div>
  )
}

type FigureGridProps = {
  children: ReactNode
  /** Columns on the 1440 frame; two on the 390 frame. */
  columns?: number
  className?: string
  style?: CSSProperties
}

/** The reference's `.figs` grid of figures; passes each FigureItem its position. */
export function FigureGrid({ children, columns = 3, className, style }: FigureGridProps) {
  return (
    <div className={cx('figs', className)} style={cssVars({ '--c': columns }, style)}>
      {Children.map(children, (child, index) =>
        isValidElement(child) && child.type === FigureItem
          ? cloneElement(child as ReactElement<FigureItemProps>, { index })
          : child,
      )}
    </div>
  )
}
