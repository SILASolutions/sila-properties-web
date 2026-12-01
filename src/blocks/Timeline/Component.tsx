import { Section } from '@/design/primitives/Section'
import { getCollection } from '@/lib/cms'
import { Timeline } from '@/motion/diagrams/Timeline'
import type { TimelineBlock as TimelineData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { type BlockContext, sectionProps } from '../section-props'

/** The reference's journey band: the split heading, then `.tlx` from Milestones in order. */
export async function TimelineBlock({
  header,
  section,
  locale,
  isFirst,
}: TimelineData & BlockContext) {
  const [text, milestones] = await Promise.all([
    blockText(locale),
    getCollection('milestones', locale, { depth: 0 }),
  ])

  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      {milestones.length ? (
        <Timeline milestones={milestones.map((m) => ({ year: m.year, text: m.text }))} />
      ) : null}
    </Section>
  )
}
