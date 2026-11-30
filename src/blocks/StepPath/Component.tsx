import { pad2 } from '@/design/primitives/NumberedList'
import { Section } from '@/design/primitives/Section'
import { cssVars } from '@/lib/css-vars'
import { fill } from '@/lib/links'
import { StepPath } from '@/motion/diagrams/StepPath'
import type { StepPathBlock as StepPathData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { type BlockContext, sectionProps } from '../section-props'

/** The reference's people: the split heading, then the path from selection to site (`.path`). */
export async function StepPathBlock({
  header,
  label,
  stepLabel,
  highlight,
  steps,
  section,
  locale,
  isFirst,
}: StepPathData & BlockContext) {
  const text = await blockText(locale)
  const template = text(stepLabel) || '{n}'

  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <StepPath
        className="mtv"
        style={cssVars({ '--mt': 96, '--mm': 40 })}
        label={text(label) || undefined}
        highlight={highlight ? highlight - 1 : undefined}
        steps={(steps ?? []).map((step, i) => ({
          label: fill(template, { n: pad2(i + 1) }),
          text: text(step.text),
        }))}
      />
    </Section>
  )
}
