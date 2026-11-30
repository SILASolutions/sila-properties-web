import { Media } from '@/design/primitives/Media'
import { Section } from '@/design/primitives/Section'
import { Slider } from '@/design/primitives/Slider'
import { getCollection, getGlobal } from '@/lib/cms'
import type { LeadersSliderBlock as LeadersSliderData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { mediaImage } from '../content'
import { type BlockContext, sectionProps } from '../section-props'

/** A name's initials ("Hiren Wala" → "HW"), for a card still waiting for its portrait. */
export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter((word) => /^[A-Za-z]/.test(word) && !/^(Dr|Mr|Ms|Mrs)\.?$/.test(word))
    .map((word) => word[0]!.toUpperCase())
    .slice(0, 2)
    .join('')

/**
 * The Properties team (docs/DESIGN_INVENTORY.md, People 3): the split heading, then the design's
 * slider of cards (the photo, or the initials on Ivory Stone until it comes; the name in d32;
 * the role), from People in the given group.
 */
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
      <Slider
        className="full tms"
        kind="cards"
        labels={{
          region: labels.slider,
          previous: labels.previous,
          next: labels.next,
          counter: strings.project.counter,
        }}
      >
        {people.map((person) => {
          const portrait = mediaImage(person.portrait)
          return (
            <div key={person.id} className="tm-c">
              {portrait ? (
                <Media image={portrait} className="tm-p" sizes="(max-width: 760px) 70vw, 19vw" />
              ) : (
                <div className="tm-p tm-i" role="img" aria-label={labels.portraitToCome}>
                  <span aria-hidden="true">{initialsOf(person.name)}</span>
                </div>
              )}
              <h3 className="t32">{person.name}</h3>
              <p className="b15">{person.title}</p>
            </div>
          )
        })}
      </Slider>
    </Section>
  )
}
