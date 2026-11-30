import type { CSSProperties } from 'react'

import type { IconName } from './icon-names'

/**
 * One of the SILA Solutions brand icons (public/admin-icons), drawn in the text's colour: Deep
 * Blue on light grounds and white on dark, the colours the brand allows (ADR-0025). Nothing when
 * no icon fits: the brand allows no others. The public site has none (CLAUDE.md design rule 3).
 */
export function Icon({
  name,
  size = 18,
  label,
}: {
  name: IconName | null
  size?: number
  label?: string
}) {
  if (!name) return null
  const style = {
    width: size,
    height: size,
    '--i': `url(/admin-icons/${name}.svg)`,
  } as CSSProperties
  return (
    <span
      className="sila-icon"
      style={style}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  )
}
