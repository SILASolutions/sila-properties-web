import type { CSSProperties, ReactNode } from 'react'

import { Grid12 } from '@/design/primitives/Grid12'
import { Section, type SectionTheme } from '@/design/primitives/Section'

/** Layout helpers for the dev-only kitchen sink. */

export const THEMES: SectionTheme[] = ['limestone', 'ivory', 'burgundy']

export function Heading({ title }: { title: string }) {
  return (
    <Grid12 className="border-t border-rule pt-48 pb-24">
      <h2 className="t40 full">{title}</h2>
    </Grid12>
  )
}

/** Frame-unit spacing as inline styles, which the reference page understands too. */
export const mt = (frame: number): CSSProperties => ({ marginTop: `calc(${frame} * var(--k))` })
export const stack = (gap: number): CSSProperties => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: `calc(${gap} * var(--k))`,
})

/** A 72/72 grid section in one theme, captioned with the theme's name. */
export function ThemeBand({
  theme,
  parity,
  children,
}: {
  theme: SectionTheme
  /** Marks the band for the visual parity test (tests/visual). */
  parity?: string
  children: ReactNode
}) {
  return (
    <div data-parity={parity}>
      <Section theme={theme} spacingTop={80} spacingBottom={80} grid>
        <p className="cap m full">{`theme="${theme}"`}</p>
        {children}
      </Section>
    </div>
  )
}
