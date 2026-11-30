import { ArrowLink } from '@/design/primitives/ArrowLink'
import { DivisionMark } from '@/design/primitives/DivisionMark'
import { Media } from '@/design/primitives/Media'
import { revealDelay } from '@/design/primitives/RowList'
import { Section } from '@/design/primitives/Section'
import { SmartLink } from '@/design/primitives/SmartLink'
import { getCollection } from '@/lib/cms'
import { cssVars } from '@/lib/css-vars'
import type { PatternId } from '@/motion/halftone/field'
import type { ServiceRowsBlock as ServiceRowsData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { mediaImage } from '../content'
import { divisionHref } from '../division-href'
import { type BlockContext, sectionProps } from '../section-props'

/** The reference's `.svc`: each division's mark and name, its lines and link, then its photo. */
export async function ServiceRowsBlock({
  header,
  section,
  locale,
  isFirst,
}: ServiceRowsData & BlockContext) {
  const [text, divisions] = await Promise.all([
    blockText(locale),
    getCollection('divisions', locale),
  ])

  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <div className="svc">
        {divisions.map((division, i) => (
          <SmartLink
            key={division.id}
            href={divisionHref(division, locale)}
            className="srow rv rl"
            style={cssVars({ '--rd': revealDelay(i) })}
          >
            <div className="l">
              <DivisionMark kind={division.mark} label={division.markLabel} size="row" />
              <span className="cap">{division.name}</span>
            </div>
            <Media
              image={mediaImage(division.rowImage)}
              mobileImage={mediaImage(division.rowImageMobile)}
              caption={division.name}
              sizes="(max-width: 760px) 100vw, 40vw"
              reveal
              pattern={Number(division.pattern ?? 0) as PatternId}
            />
            <div className="d">
              {division.rowLine ? <p className="b14 m">{division.rowLine}</p> : null}
              {(division.moreLines ?? []).map((line, j) => (
                <p key={line.id ?? j} className="b14 m">
                  {line.text}
                </p>
              ))}
              {division.rowLinkLabel ? <ArrowLink>{division.rowLinkLabel}</ArrowLink> : null}
            </div>
          </SmartLink>
        ))}
      </div>
    </Section>
  )
}
