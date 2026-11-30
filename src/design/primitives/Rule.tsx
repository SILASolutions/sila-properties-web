import { cx } from '@/lib/cx'

type RuleProps = {
  /** The full-strength line that heads a group (ink on light, cotton on dark). */
  strong?: boolean
  className?: string
}

/** A 1px hairline in the section's rule colour. */
export function Rule({ strong = false, className }: RuleProps) {
  return <hr className={cx('rule', strong && 'strong', className)} />
}
