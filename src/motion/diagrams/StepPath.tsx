import type { CSSProperties } from 'react'

import { cssVars } from '@/lib/css-vars'
import { cx } from '@/lib/cx'

export type PathStep = {
  /** The small caps label above the step (e.g. "Step 01"). */
  label: string
  text: string
}

type StepPathProps = {
  steps: PathStep[]
  /** Index of the step drawn in orange, with its row of squares. */
  highlight?: number
  label?: string
  className?: string
  style?: CSSProperties
}

/** Squares joined by a line that draws across, one step highlighted (the reference's `.path`). */
export function StepPath({ steps, highlight, label, className, style }: StepPathProps) {
  return (
    <div
      className={cx('path', className)}
      data-fx=""
      role={label ? 'group' : undefined}
      aria-label={label}
      style={cssVars({ '--n': steps.length }, style)}
    >
      {steps.map((step, i) => (
        <div
          key={i}
          className={cx('st', i === highlight && 'o')}
          style={cssVars({ '--d': `${i * 250}ms` })}
        >
          <span className="cap m">{step.label}</span>
          <p className="b20">{step.text}</p>
          {i === highlight ? (
            <span className="q" aria-hidden="true">
              <b />
              <b />
              <b />
              <b />
            </span>
          ) : null}
        </div>
      ))}
    </div>
  )
}
