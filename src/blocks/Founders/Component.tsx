import { Media } from '@/design/primitives/Media'
import { Section } from '@/design/primitives/Section'
import { getCollection, getGlobal } from '@/lib/cms'
import type { FoundersBlock as FoundersData } from '@/payload-types'

import { BlockHeader } from '../BlockHeader'
import { blockText } from '../block-text'
import { mediaImage } from '../content'
import { type BlockContext, sectionProps } from '../section-props'
import { BioToggle } from './Component.client'

/** The founders' cards (layout.css `.fdr`), from People in the given group. */
export async function FoundersBlock({
  header,
  group,
  section,
  locale,
  isFirst,
}: FoundersData & BlockContext) {
  const [text, people, strings] = await Promise.all([
    blockText(locale),
    getCollection('people', locale, group ? { where: { group: { equals: group } } } : {}),
    getGlobal('ui-strings', locale),
  ])
  const words = strings.people

  return (
    <Section {...sectionProps(section)} grid className="fdr">
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <div className="fdr-g">
        {people.map((person) => {
          const portrait = mediaImage(person.portrait)
          return (
            <article key={person.id} className="fdr-c">
              <div className="fdr-p">
                <Media image={portrait} className="fdr-ph" sizes="(max-width: 760px) 100vw, 45vw" />
                {person.bio ? (
                  <div className="fdr-b" id={`bio-${person.id}`} hidden>
                    <p className="cap">{words.biography}</p>
                    <p className="b24">{person.bio}</p>
                  </div>
                ) : null}
              </div>
              <h3 className="t44">{person.name}</h3>
              <p className="cap fdr-r">{person.title}</p>
              {person.oneLiner ? <p className="t28">{person.oneLiner}</p> : null}
              {person.bio ? (
                <BioToggle
                  target={`bio-${person.id}`}
                  open={words.readBio}
                  close={words.closeBio}
                  name={person.name}
                />
              ) : null}
            </article>
          )
        })}
      </div>
    </Section>
  )
}
