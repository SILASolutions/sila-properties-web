import { cssVars } from '@/lib/css-vars'
import { cx } from '@/lib/cx'

type MeterProps = {
  /** Filled share, in percent. */
  value: number
  /** An orange extension after the fill, in percent (a range: "30 to 40%" is 30 + 10). */
  range?: number
  /** Start delay, so meters in a row fill one after another. */
  delayMs?: number
  className?: string
}

/**
 * A percentage drawn as a filling bar (the reference's `.mtr`). It fills when it, or the figure
 * around it, is revealed. Decorative: the figure states the number.
 */
export function Meter({ value, range, delayMs, className }: MeterProps) {
  const delay = delayMs === undefined ? undefined : `${delayMs}ms`
  return (
    <div className={cx('mtr', className)} data-fx="" aria-hidden="true">
      <div className="tr">
        <i style={cssVars({ '--w': `${value}%`, '--d': delay })} />
        {range ? (
          <i
            className="o"
            style={cssVars({ '--l': `${value}%`, '--w': `${range}%`, '--d': delay })}
          />
        ) : null}
      </div>
    </div>
  )
}
