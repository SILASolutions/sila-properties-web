import { revealDelay } from '@/design/primitives/RowList'
import { cssVars } from '@/lib/css-vars'
import { cx } from '@/lib/cx'

export type OptionCard = {
  title: string
  text: string
  /** with: a filled orange second square (e.g. with operators); without: an empty one. */
  icon: 'with' | 'without'
}

type OptionCardsProps = {
  options: OptionCard[]
  headingLevel?: 'h3' | 'h4'
  className?: string
}

/** Two options side by side, each with a square pair (the reference's `.opt`: wet/dry lease). */
export function OptionCards({ options, headingLevel = 'h3', className }: OptionCardsProps) {
  const Heading = headingLevel
  return (
    <div className={cx('opt', className)}>
      {options.map((option, i) => (
        <div key={i} className="rv" style={cssVars({ '--rd': revealDelay(i) })}>
          <span className="ic" aria-hidden="true">
            <b />
            <b className={option.icon === 'with' ? 'o' : 'x'} />
          </span>
          <Heading className="t32">{option.title}</Heading>
          <p className="b14 m">{option.text}</p>
        </div>
      ))}
    </div>
  )
}
