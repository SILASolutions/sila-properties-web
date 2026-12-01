import Image from 'next/image'

import { Section } from '@/design/primitives/Section'
import type { PartnersGridBlock as PartnersGridData } from '@/payload-types'

import { BlockHeader } from '../BlockHeader'
import { blockText } from '../block-text'
import { mediaImage } from '../content'
import { type BlockContext, sectionProps } from '../section-props'

/** The partners' grid (layout.css `.ptn`): four across, a cell each. */
export async function PartnersGridBlock({
  header,
  partners,
  section,
  locale,
  isFirst,
}: PartnersGridData & BlockContext) {
  const text = await blockText(locale)
  return (
    <Section {...sectionProps(section)} grid>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <ul className="ptn full">
        {(partners ?? []).map((partner, i) => {
          const logo = mediaImage(partner.logo)
          return (
            <li key={partner.id ?? i}>
              {partner.discipline ? <p className="cap">{text(partner.discipline)}</p> : null}
              <div className="ptn-m">
                {logo ? (
                  <Image
                    src={logo.url}
                    alt={partner.name}
                    width={380}
                    height={128}
                    sizes="(max-width: 760px) 40vw, 20vw"
                  />
                ) : (
                  <p className="t32">{partner.name}</p>
                )}
              </div>
              {partner.project ? <p className="b15">{text(partner.project)}</p> : null}
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
