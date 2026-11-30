import { Section } from '@/design/primitives/Section'
import type { SplitBlock as SplitData } from '@/payload-types'

import { BlockHeader, headerClass } from '../BlockHeader'
import { blockText } from '../block-text'
import { Pictures } from '../ImagePair/Pictures'
import { type BlockContext, sectionProps } from '../section-props'

/** The reference's `.split` section, with an optional image pair or photo strip. */
export async function SplitBlock({
  header,
  pictures,
  images,
  section,
  locale,
  isFirst,
}: SplitData & BlockContext) {
  const text = await blockText(locale)
  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <Pictures kind={pictures} images={images} />
    </Section>
  )
}
