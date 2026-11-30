import { Section } from '@/design/primitives/Section'
import { cx } from '@/lib/cx'
import type { CareersBandBlock as CareersData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { type BlockContext, sectionProps } from '../section-props'

/** The reference's `.careers` band: the split heading on ink, its button light. */
export async function CareersBandBlock({
  header,
  section,
  locale,
  isFirst,
}: CareersData & BlockContext) {
  const text = await blockText(locale)
  return (
    <Section {...sectionProps(section)} grid className={cx(headerClass(header), 'careers')}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
    </Section>
  )
}
