import type { CSSProperties, ReactNode } from 'react'

import { cx } from '@/lib/cx'

import { SmartLink } from './SmartLink'

type ArrowLinkProps = {
  children: ReactNode
  /** Without an href it renders as a span, for use inside a larger link (a card). */
  href?: string
  newTab?: boolean
  className?: string
  style?: CSSProperties
  /** Counted as a call to action (analytics' cta_click; M12). */
  cta?: boolean
}

/** The reference's `.al`: caps text and a line that grows on hover. */
export function ArrowLink({ children, href, newTab, className, style, cta }: ArrowLinkProps) {
  const line = <i aria-hidden="true" />
  if (href === undefined) {
    return (
      <span className={cx('al', className)} style={style}>
        {children}
        {line}
      </span>
    )
  }
  return (
    <SmartLink
      href={href}
      newTab={newTab}
      className={cx('al', className)}
      style={style}
      data-cta={cta ? '' : undefined}
    >
      {children}
      {line}
    </SmartLink>
  )
}
