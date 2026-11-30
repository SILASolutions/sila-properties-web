import type { ReactNode } from 'react'

import { cx } from '@/lib/cx'

type LabelProps = {
  children: ReactNode
  /** An optional index shown before the label, e.g. "01". */
  index?: string
  as?: 'p' | 'span' | 'div' | 'h2' | 'h3'
  className?: string
}

/** Section label: caps in the muted colour (the reference's `.lbl`). */
export function Label({ children, index, as: Tag = 'p', className }: LabelProps) {
  return (
    <Tag className={cx('lbl', className)}>
      {index ? <span className="ix">{index}</span> : null}
      {children}
    </Tag>
  )
}
