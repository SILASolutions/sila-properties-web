import type { CSSProperties, ReactNode } from 'react'

import type { SectionTheme } from '@/design/primitives/Section'
import { cx } from '@/lib/cx'
import { Lens } from '@/motion/Lens'

/**
 * The story's panel layouts, from the reference's home direction C (p1–p8). Each places its
 * content in the 1440 × 900 frame scaled by --h (story.css); on narrow screens they stack.
 */
export type PanelLayout =
  | 'intro'
  | 'imagePair'
  | 'statement'
  | 'footprint'
  | 'divisions'
  | 'sectors'
  | 'clients'
  | 'contact'

const LAYOUT_CLASS: Record<PanelLayout, string> = {
  intro: 'p1',
  imagePair: 'p2',
  statement: 'p3',
  footprint: 'p4',
  divisions: 'p5',
  sectors: 'p6',
  clients: 'p7',
  contact: 'p8',
}

/**
 * The plain-ground layouts that get the cursor lens (ADR-0018). The intro has its own live field,
 * the image pair its mosaic, and the contact panel's form stays calm.
 */
const LENS_LAYOUTS = new Set<PanelLayout>([
  'statement',
  'footprint',
  'divisions',
  'sectors',
  'clients',
])

const THEME_CLASS: Record<SectionTheme, string | undefined> = {
  cotton: undefined,
  ink: 'dark',
  navy: 'navy',
}

type StoryPanelProps = {
  layout: PanelLayout
  theme?: SectionTheme
  label?: string
  /** `pw` with a `--pw` style overrides the layout's width (frame px, desktop only). */
  className?: string
  style?: CSSProperties
  children: ReactNode
}

/** One panel of the HorizontalStory. */
export function StoryPanel({
  layout,
  theme = 'cotton',
  label,
  className,
  style,
  children,
}: StoryPanelProps) {
  return (
    <div
      className={cx('pn', LAYOUT_CLASS[layout], THEME_CLASS[theme], className)}
      style={style}
      role={label ? 'group' : undefined}
      aria-label={label}
    >
      {LENS_LAYOUTS.has(layout) ? <Lens /> : null}
      {children}
    </div>
  )
}
