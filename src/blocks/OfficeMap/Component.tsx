import { Fragment } from 'react'

import { Button } from '@/design/primitives/Button'
import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Label } from '@/design/primitives/Label'
import { Section } from '@/design/primitives/Section'
import { getGlobal } from '@/lib/cms'
import { fill } from '@/lib/links'
import type { OfficeMapBlock as OfficeMapData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockTitle } from '../BlockTitle'
import { lines } from '../content'
import { type BlockContext, sectionProps } from '../section-props'
import { MapLoader } from './Component.client'

/** The office beside its map (layout.css `.ofm`). */
export async function OfficeMapBlock({
  label,
  title,
  sub,
  address,
  mapsLabel,
  mapsUrl,
  place,
  embedUrl,
  section,
  locale,
  isFirst,
}: OfficeMapData & BlockContext) {
  const [text, strings] = await Promise.all([blockText(locale), getGlobal('ui-strings', locale)])
  const where = text(place)
  return (
    <Section {...sectionProps(section)} grid className="ofm">
      <div className="ofm-c">
        {label ? <Label>{text(label)}</Label> : null}
        <BlockTitle isFirst={isFirst} className="t88">
          {lines(text(title)).map((line, i) => (
            <Fragment key={i}>
              {i ? <br /> : null}
              <HeadlineText text={line} />
            </Fragment>
          ))}
        </BlockTitle>
        {sub ? <p className="sub">{text(sub)}</p> : null}
        <address className="b24">{text(address)}</address>
        {mapsUrl && mapsLabel ? <Button href={mapsUrl}>{text(mapsLabel)}</Button> : null}
      </div>
      <MapLoader
        embedUrl={embedUrl ?? null}
        place={where}
        show={strings.general.showMap}
        title={fill(strings.general.mapTitle, { place: where })}
      />
    </Section>
  )
}
