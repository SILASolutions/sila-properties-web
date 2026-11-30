import { Section } from '@/design/primitives/Section'
import { Cycle, type CycleStep } from '@/motion/diagrams/Cycle'
import type { CycleBlock as CycleData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { type BlockContext, sectionProps } from '../section-props'

/** The reference's approach: the split heading, then Monitor → Benchmark → Act (`.cyc`). */
export async function CycleBlock({
  header,
  label,
  steps,
  section,
  locale,
  isFirst,
}: CycleData & BlockContext) {
  const text = await blockText(locale)
  const three = (steps ?? []).slice(0, 3).map((s) => ({ title: text(s.title), text: text(s.text) }))

  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      {three.length === 3 ? (
        <Cycle
          steps={three as [CycleStep, CycleStep, CycleStep]}
          label={text(label) || undefined}
        />
      ) : null}
    </Section>
  )
}
