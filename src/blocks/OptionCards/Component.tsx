import { Section } from '@/design/primitives/Section'
import { OptionCards } from '@/motion/diagrams/OptionCards'
import type { OptionCardsBlock as OptionCardsData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { type BlockContext, sectionProps } from '../section-props'

/** Two options side by side with their square pairs (the reference's `.opt`). */
export async function OptionCardsBlock({
  header,
  options,
  section,
  locale,
  isFirst,
}: OptionCardsData & BlockContext) {
  const text = await blockText(locale)
  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <OptionCards
        options={(options ?? []).map((option) => ({
          title: text(option.title),
          text: text(option.text),
          icon: option.icon ?? 'with',
        }))}
      />
    </Section>
  )
}
