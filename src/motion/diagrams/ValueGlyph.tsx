import type { ReactNode } from 'react'

import { cx } from '@/lib/cx'

export const GLYPHS = ['Discovery', 'Trust', 'Collaboration', 'Focus', 'Management'] as const
export type GlyphName = (typeof GLYPHS)[number]

/** The 8 × 8 dot grid behind most glyphs (the reference's `dots`), minus skipped dots. */
function Dots({ skip = () => false }: { skip?: (x: number, y: number) => boolean }) {
  const dots = []
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      if (skip(x, y)) continue
      dots.push(
        <rect
          key={`${x}-${y}`}
          x={8 + x * 9.4 - 1}
          y={8 + y * 9.4 - 1}
          width="2"
          height="2"
          fill="currentColor"
          opacity=".35"
        />,
      )
    }
  }
  return <>{dots}</>
}

const ink = { fill: 'none', stroke: 'currentColor' } as const

const SHAPES: Record<GlyphName, ReactNode> = {
  Focus: (
    <>
      <Dots />
      <path d="M6 20V6h14M74 20V6H60M6 60v14h14M74 60v14H60" {...ink} strokeWidth="1.6" />
      <rect className="os" x="31" y="31" width="18" height="18" fill="none" strokeWidth="1.6" />
      <rect x="38.5" y="38.5" width="3" height="3" fill="currentColor" />
    </>
  ),
  Discovery: (
    <>
      <Dots />
      <rect className="os" x="44" y="7" width="24" height="24" fill="none" strokeWidth="1.6" />
    </>
  ),
  Trust: (
    <>
      <Dots />
      <path d="M7 7H54V54M7 7V54H54M7 30H54M30 7V54" {...ink} strokeWidth="1.2" opacity=".55" />
      <rect className="o" x="40" y="40" width="34" height="34" />
    </>
  ),
  Collaboration: (
    <>
      <rect x="6" y="6" width="68" height="68" {...ink} strokeWidth="1.6" />
      <path d="M40 6V74M6 40H74" stroke="currentColor" strokeWidth="1" />
      <rect className="o" x="32" y="32" width="16" height="16" />
    </>
  ),
  Management: (
    <>
      <Dots skip={(x) => x < 2} />
      <path className="os" d="M12 8V72" strokeWidth="1.6" />
      <path
        className="os"
        d="M12 12H72M12 26H72M12 40H72M12 54H72M12 68H72"
        strokeWidth="1"
        opacity=".55"
      />
      {[12, 26, 40, 54, 68].flatMap((y) =>
        [30, 48, 66].map((x) => (
          <rect key={`${x}-${y}`} x={x - 2} y={y - 2} width="4" height="4" fill="currentColor" />
        )),
      )}
    </>
  ),
}

/**
 * The small square diagrams beside values and FM360 (the reference's `diagram()`), drawn in
 * the text colour with an orange accent. Decorative: the title next to it says what it means.
 */
export function ValueGlyph({ name, className }: { name: GlyphName; className?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={cx('vg', className)} aria-hidden="true" focusable="false">
      {SHAPES[name]}
    </svg>
  )
}
