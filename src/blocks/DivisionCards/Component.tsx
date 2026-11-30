import { ArrowLink } from '@/design/primitives/ArrowLink'
import { DivisionMark } from '@/design/primitives/DivisionMark'
import { revealDelay } from '@/design/primitives/RowList'
import { Section } from '@/design/primitives/Section'
import { SmartLink } from '@/design/primitives/SmartLink'
import { getCollection } from '@/lib/cms'
import { cssVars } from '@/lib/css-vars'
import { TileMosaic } from '@/motion/TileMosaic'
import type { DivisionCardsBlock as DivisionCardsData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { doc, focalOf } from '../content'
import { divisionHref } from '../division-href'
import { type BlockContext, sectionProps } from '../section-props'

/** The reference's `.sqcards`: four square tile mosaics with each division's mark and line. */
export async function DivisionCardsBlock({
  header,
  section,
  locale,
  isFirst,
}: DivisionCardsData & BlockContext) {
  const [text, divisions] = await Promise.all([
    blockText(locale),
    getCollection('divisions', locale),
  ])

  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <div className="sqcards">
        {divisions.map((division, i) => {
          const image = doc(division.cardImage)
          return (
            <SmartLink
              key={division.id}
              href={divisionHref(division, locale)}
              className="card rv"
              style={cssVars({ '--rd': revealDelay(i) })}
            >
              {image?.url ? (
                <TileMosaic
                  src={image.url}
                  edge="b"
                  cols={9}
                  focal={focalOf(image)}
                  label={division.name}
                />
              ) : (
                <span className="tm ph" aria-hidden="true" />
              )}
              <span className="mk">
                <DivisionMark kind={division.mark} label={division.markLabel} size="card" />
              </span>
              <p className="b14 m">{division.cardLine}</p>
              <ArrowLink>{division.cardLinkLabel}</ArrowLink>
            </SmartLink>
          )
        })}
      </div>
    </Section>
  )
}
