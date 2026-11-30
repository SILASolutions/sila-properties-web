import { Media } from '@/design/primitives/Media'
import { Section } from '@/design/primitives/Section'
import { getCollection, getGlobal } from '@/lib/cms'
import type { LeadersSliderBlock as LeadersSliderData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { mediaImage } from '../content'
import { type BlockContext, sectionProps } from '../section-props'
import { LeadersTrack } from './Component.client'

/** The reference's leadership section: the split heading, then the slider of People. */
export async function LeadersSliderBlock({
  header,
  group,
  section,
  locale,
  isFirst,
}: LeadersSliderData & BlockContext) {
  const [text, people, strings] = await Promise.all([
    blockText(locale),
    getCollection('people', locale, group ? { where: { group: { equals: group } } } : {}),
    getGlobal('ui-strings', locale),
  ])
  const labels = strings.people

  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <LeadersTrack
        total={people.length}
        labels={{
          previous: labels.previous,
          next: labels.next,
          range: labels.range,
          slider: labels.slider,
        }}
      >
        {people.map((person) => {
          const portrait = mediaImage(person.portrait)
          return (
            <div key={person.id} className="ldr">
              {portrait ? (
                <Media
                  className="pt"
                  image={portrait}
                  sizes="(max-width: 760px) 55vw, 18vw"
                  reveal
                />
              ) : (
                <div className="pt">
                  <span className="b12 m">{labels.portraitToCome}</span>
                </div>
              )}
              <h3 className="b20">{person.name}</h3>
              <p className="b12 m">{person.title}</p>
              {person.group ? <p className="cap m dv">{person.group}</p> : null}
            </div>
          )
        })}
      </LeadersTrack>
    </Section>
  )
}
