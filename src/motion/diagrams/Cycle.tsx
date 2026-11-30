import { pad2 } from '@/design/primitives/NumberedList'
import { cssVars } from '@/lib/css-vars'
import { cx } from '@/lib/cx'

export type CycleStep = { title: string; text: string }

type CycleProps = {
  /** Three steps; the line runs 1 → 2 → 3 and the orange line loops back to 1. */
  steps: [CycleStep, CycleStep, CycleStep]
  /** Accessible name for the diagram. */
  label?: string
  headingLevel?: 'h3' | 'h4'
  className?: string
}

/** Monitor → Benchmark → Act and back again (the reference's `.cyc`). */
export function Cycle({ steps, label, headingLevel = 'h3', className }: CycleProps) {
  const Heading = headingLevel
  return (
    <div
      className={cx('cyc', className)}
      data-fx=""
      role={label ? 'group' : undefined}
      aria-label={label}
    >
      <svg viewBox="0 0 1360 120" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength={1} d="M48 60 H461 M509 60 H922" />
        <path
          pathLength={1}
          className="o"
          d="M946 84 C 946 116, 946 116, 900 116 L 48 116 C 24 116, 24 116, 24 84"
        />
      </svg>
      {steps.map((step, i) => (
        <div key={i} className="nd" style={cssVars({ '--d': `${i * 300}ms` })}>
          <span className="sqb" aria-hidden="true">
            {pad2(i + 1)}
          </span>
          <Heading className="t32">{step.title}</Heading>
          <p className="b14 m">{step.text}</p>
        </div>
      ))}
    </div>
  )
}
