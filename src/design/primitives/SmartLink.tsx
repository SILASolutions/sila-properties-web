import Link from 'next/link'
import type { AnchorHTMLAttributes, ReactNode } from 'react'

export type SmartLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href: string
  /** Opens in a new tab (external links, files). */
  newTab?: boolean
  children?: ReactNode
}

const isInternal = (href: string) => href.startsWith('/') && !href.startsWith('//')

/** A site path goes through next/link (prefetch, client navigation); anything else is a plain anchor. */
export function SmartLink({ href, newTab, children, ...rest }: SmartLinkProps) {
  const target = newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {}
  if (isInternal(href) && !newTab) {
    return (
      <Link href={href} {...rest}>
        {children}
      </Link>
    )
  }
  return (
    <a href={href} {...target} {...rest}>
      {children}
    </a>
  )
}
