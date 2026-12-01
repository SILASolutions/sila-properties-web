import { WORDMARKS, type WordmarkVariant } from '@/design/brand'
import { cx } from '@/lib/cx'

type WordmarkProps = {
  variant?: WordmarkVariant
  /**
   * Accessible name. Leave it out when the wordmark sits inside a link or heading that already
   * names it; the mark is then hidden from assistive technology.
   */
  label?: string
  className?: string
}

/**
 * The SILA wordmark, drawn from its file in public/brand in the current text colour. It fills the
 * width of its container. No effects are ever applied to it (CLAUDE.md design rule 7).
 */
export function Wordmark({ variant = 'line', label, className }: WordmarkProps) {
  const mark = WORDMARKS[variant]
  return (
    <svg
      className={cx('wm', className)}
      viewBox={`0 0 ${mark.width} ${mark.height}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <use href={mark.href} />
    </svg>
  )
}
