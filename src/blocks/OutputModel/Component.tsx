import { Section } from '@/design/primitives/Section'
import { OutputModel } from '@/motion/diagrams/OutputModel'
import type { OutputModelBlock as OutputModelData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { type BlockContext, sectionProps } from '../section-props'

/** The reference's contract model: the split heading, then fee → SLAs → scorecard (`.om`). */
export async function OutputModelBlock({
  header,
  label,
  first,
  second,
  outcome,
  section,
  locale,
  isFirst,
}: OutputModelData & BlockContext) {
  const text = await blockText(locale)
  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <OutputModel
        steps={[text(first), text(second)]}
        outcome={text(outcome)}
        label={text(label) || undefined}
      />
    </Section>
  )
}
