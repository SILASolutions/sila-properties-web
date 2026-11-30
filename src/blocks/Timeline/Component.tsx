import { Section } from '@/design/primitives/Section'
import { getCollection, getGlobal } from '@/lib/cms'
import type { TimelineBlock as TimelineData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { type BlockContext, sectionProps } from '../section-props'
import { Journey } from './Journey'

/** The journey band (About 3): the heading, then the design's timeline from Milestones in order. */
export async function TimelineBlock({
  header,
  section,
  locale,
  isFirst,
}: TimelineData & BlockContext) {
  const [text, milestones, strings] = await Promise.all([
    blockText(locale),
    getCollection('milestones', locale, { depth: 0 }),
    getGlobal('ui-strings', locale),
  ])

  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      {milestones.length ? (
        <Journey
          milestones={milestones.map((m) => ({ year: m.year, text: m.text }))}
          counter={strings.project.counter}
        />
      ) : null}
    </Section>
  )
}
