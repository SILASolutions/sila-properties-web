import { DIVISION_MARKS, type DivisionMarkKind, ratioOf } from '@/design/brand'
import { cssVars } from '@/lib/css-vars'
import { cx } from '@/lib/cx'

/** Mark heights in frame px, desktop then mobile, as the reference sets them per context. */
export type MarkHeight = { desktop: number; mobile: number }

export type MarkSize = 'hero' | 'title' | 'card' | 'row'

/** The FFS mark is stacked, so it's drawn taller to match the others' visual weight. */
export const MARK_SIZES: Record<MarkSize, { default: MarkHeight; ffs: MarkHeight }> = {
  /** Division page heroes. */
  hero: { default: { desktop: 42, mobile: 23 }, ffs: { desktop: 72, mobile: 40 } },
  /**
   * A division page's headline (ADR-0028): "SILA" as tall as the 104 headline's capitals it
   * replaces (42 on phones), so the page keeps its proportions.
   */
  title: { default: { desktop: 112, mobile: 46 }, ffs: { desktop: 192, mobile: 80 } },
  /** Division cards (home story panel, services). */
  card: { default: { desktop: 23, mobile: 19 }, ffs: { desktop: 40, mobile: 32 } },
  /** Service rows. */
  row: { default: { desktop: 46, mobile: 29 }, ffs: { desktop: 80, mobile: 51 } },
}

type DivisionMarkProps = {
  kind: DivisionMarkKind
  /** The division's name, from the CMS (e.g. "SILA FM"). */
  label: string
  /** A context preset, or explicit heights. */
  size?: MarkSize | MarkHeight
  className?: string
  /** The name is already in the text beside it (a headline's hidden words): hidden from readers. */
  decorative?: boolean
}

/** A division mark (the reference's `.sbm`): sized by height, width from the mark's ratio. */
export function DivisionMark({
  kind,
  label,
  size = 'card',
  className,
  decorative = false,
}: DivisionMarkProps) {
  const mark = DIVISION_MARKS[kind]
  const height =
    typeof size === 'string' ? MARK_SIZES[size][kind === 'ffs' ? 'ffs' : 'default'] : size

  return (
    <svg
      className={cx('sbm', className)}
      viewBox={`0 0 ${mark.width} ${mark.height}`}
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label })}
      focusable="false"
      style={cssVars({
        '--r': ratioOf(mark).toFixed(4),
        '--d': height.desktop,
        '--mo': height.mobile,
      })}
    >
      <use href={mark.href} />
    </svg>
  )
}
