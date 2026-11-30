import { cx } from '@/lib/cx'

type PriceScaleProps = {
  /** The two ends, already resolved from Stats (e.g. "INR 50", "INR 1,000"). */
  from: string
  to: string
  className?: string
}

/**
 * A price range drawn as a bar between two orange squares (the reference's `.scale`). Sits in a
 * row of a RowList; decorative, since the row's text states the range.
 */
export function PriceScale({ from, to, className }: PriceScaleProps) {
  return (
    <div className={cx('scale', className)} data-fx="" aria-hidden="true">
      <div className="bar">
        <i />
        <b style={{ left: 0 }} />
        <b style={{ right: 0 }} />
      </div>
      <div className="ends cap m">
        <span>{from}</span>
        <span>{to}</span>
      </div>
    </div>
  )
}
