import type { CSSProperties } from 'react'

import type { IconName } from './icon-names'

/**
 * One of the SILA Properties brand icons (public/admin-icons, the supplied PNGs used as a mask),
 * drawn in the text's colour: burgundy on light grounds and white on dark, the colours the brand
 * allows. Nothing when no icon fits: the brand allows no others.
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
    '--i': `url(/admin-icons/${name}.png)`,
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
