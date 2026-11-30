import type { CSSProperties, ReactNode } from 'react'

/** A block's main title: the page's h1 when the block comes first, an h2 otherwise. */
export function BlockTitle({
  isFirst,
  className,
  style,
  children,
}: {
  isFirst: boolean
  className?: string
  style?: CSSProperties
  children: ReactNode
}) {
  return isFirst ? (
    <h1 className={className} style={style}>
      {children}
    </h1>
  ) : (
    <h2 className={className} style={style}>
      {children}
    </h2>
  )
}
