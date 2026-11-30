import type { CSSProperties } from 'react'

/**
 * Typed inline custom properties, for the reference's per-element variables (`--c`, `--d`, `--pt`
 * …). Undefined values are dropped, so callers can pass optional settings straight through.
 */
export function cssVars(
  vars: Record<`--${string}`, string | number | undefined>,
  style?: CSSProperties,
): CSSProperties {
  const defined = Object.fromEntries(
    Object.entries(vars).filter(([, value]) => value !== undefined),
  )
  return { ...style, ...defined }
}
