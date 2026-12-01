import type { HTMLAttributes, ReactNode } from 'react'

import { cx } from '@/lib/cx'

type Grid12Props = HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'section' | 'header' | 'footer' | 'article' | 'ul' | 'ol'
  children?: ReactNode
}

/** The 12-column page grid: --g gutters, --m page margins (the reference's `.g12`). */
export function Grid12({ as: Tag = 'div', className, children, ...rest }: Grid12Props) {
  return (
    <Tag className={cx('g12', className)} {...rest}>
      {children}
    </Tag>
  )
}
