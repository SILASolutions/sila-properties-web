import { pad2 } from '@/design/primitives/NumberedList'
import { cssVars } from '@/lib/css-vars'
import { cx } from '@/lib/cx'

type OutputModelProps = {
  /** The two inputs (e.g. "Management fee", "Agreed SLAs and KPIs"). */
  steps: [string, string]
  /** The outcome, shown with the scorecard squares (e.g. "A scorecard you can see"). */
  outcome: string
  label?: string
  className?: string
}

const SCORECARD_SQUARES = 24

/** Fee → SLAs → scorecard, joined by drawn arrows (the reference's `.om`). */
export function OutputModel({ steps, outcome, label, className }: OutputModelProps) {
  return (
    <div
      className={cx('om', className)}
      data-fx=""
      role={label ? 'group' : undefined}
      aria-label={label}
    >
      <div style={cssVars({ '--d': '0ms' })}>
        <span className="cap ix" aria-hidden="true">
          {pad2(1)}
        </span>
        <p className="t32">{steps[0]}</p>
      </div>
      <i style={cssVars({ '--d': '350ms' })} aria-hidden="true" />
      <div style={cssVars({ '--d': '450ms' })}>
        <span className="cap ix" aria-hidden="true">
          {pad2(2)}
        </span>
        <p className="t32">{steps[1]}</p>
      </div>
      <i style={cssVars({ '--d': '800ms' })} aria-hidden="true" />
      <div style={cssVars({ '--d': '900ms' })}>
        <span className="sc" aria-hidden="true">
          {Array.from({ length: SCORECARD_SQUARES }, (_, i) => (
            <b key={i} />
          ))}
        </span>
        <p className="t32">{outcome}</p>
      </div>
    </div>
  )
}
