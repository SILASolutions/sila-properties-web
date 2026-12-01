import type { CSSProperties, ReactNode } from 'react'

import { DEFAULT_THEME, type SectionTheme, spacingOf, THEME_CLASS } from '@/design/sections'
import { cssVars } from '@/lib/css-vars'
import { cx } from '@/lib/cx'

export type { SectionTheme } from '@/design/sections'

/**
 * Space above or below the section in frame px: one of the design's steps (src/design/sections.ts,
 * with its own 390-frame value) or explicit values for both frames.
 */
export type SectionSpacing = 'none' | 80 | 120 | 160 | { desktop: number; mobile: number }

export type SnapMode = 'auto' | 'start' | 'off'

export type SectionProps = {
  theme?: SectionTheme
  spacingTop?: SectionSpacing
  spacingBottom?: SectionSpacing
  /** How the M3 SnapScroller treats this section. */
  snap?: SnapMode
  /** The section's id, for anchor links. */
  anchor?: string
  hideOn?: 'mobile' | 'desktop'
  /** 'off' renders this section's motion in its final state, whatever the site's tier. */
  motion?: 'off'
  /**
   * The design's entrance: the section's content fades in and rises as it comes into view, and its
   * photos settle (primitives.css, ADR-0003). On by default; the first section shows at once.
   */
  reveal?: boolean
  /** Lays the children out on the 12-column grid. */
  grid?: boolean
  /** Accessible name, for sections without a visible heading. */
  label?: string
  /** Its place in the page's layout, for the visual editor (draft mode only; ADR-0024). */
  editId?: string
  className?: string
  style?: CSSProperties
  children?: ReactNode
}

type Resolved = { desktop: number; mobile?: number } | null

const resolve = (spacing: SectionSpacing): Resolved => {
  if (spacing === 'none') return null
  if (typeof spacing === 'number') return spacingOf(String(spacing)) ?? { desktop: spacing }
  return spacing
}

/** Every top-level block renders inside a Section (CLAUDE.md scroll rules). */
export function Section({
  theme = DEFAULT_THEME,
  spacingTop = 160,
  spacingBottom = 160,
  snap = 'auto',
  anchor,
  hideOn,
  motion,
  reveal = true,
  grid = false,
  label,
  editId,
  className,
  style,
  children,
}: SectionProps) {
  const top = resolve(spacingTop)
  const bottom = resolve(spacingBottom)

  return (
    <section
      id={anchor}
      aria-label={label}
      data-snap={snap}
      data-theme={theme}
      data-motion={motion}
      data-sila-section={editId}
      className={cx(
        THEME_CLASS[theme] ?? THEME_CLASS[DEFAULT_THEME],
        grid && 'g12',
        reveal && 'rv',
        top && 'ptv',
        bottom && 'pbv',
        hideOn === 'mobile' && 'hide-m',
        hideOn === 'desktop' && 'show-m',
        className,
      )}
      style={cssVars(
        {
          '--pt': top?.desktop,
          '--mp': top?.mobile,
          '--pb': bottom?.desktop,
          '--mb': bottom?.mobile,
        },
        style,
      )}
    >
      {children}
    </section>
  )
}
