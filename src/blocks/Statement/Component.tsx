import Image from 'next/image'
import { Fragment } from 'react'

import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Label } from '@/design/primitives/Label'
import { Section } from '@/design/primitives/Section'
import type { StatementBlock as StatementData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockTitle } from '../BlockTitle'
import { mediaImage } from '../content'
import { Cta } from '../Cta'
import { type BlockContext, sectionProps } from '../section-props'

/**
 * A centred statement (layout.css `.stm`): the label over the gradient line, the title in lines
 * with photo windows inside them, the sub-label, the lede and a button.
 */
export async function StatementBlock({
  label,
  lines,
  sub,
  lede,
  cta,
  section,
  locale,
  isFirst,
}: StatementData & BlockContext) {
  const text = await blockText(locale)
  return (
    <Section {...sectionProps(section)} grid className="stm">
      {label ? <Label>{text(label)}</Label> : null}
      <span className="gl" aria-hidden="true" />
      <BlockTitle isFirst={isFirst} className="t88">
        {(lines ?? []).map((line, i) => {
          const image = mediaImage(line.image)
          return (
            <Fragment key={line.id ?? i}>
              {i ? <br /> : null}
              {line.before ? <HeadlineText text={text(line.before)} /> : null}
              {image ? (
                // A window onto a photo, inside the heading: decorative, so it takes no words.
                <span className="stm-w" aria-hidden="true">
                  <Image
                    src={image.url}
                    alt=""
                    fill
                    sizes="160px"
                    style={{ objectPosition: `${image.focalX ?? 50}% ${image.focalY ?? 50}%` }}
                  />
                </span>
              ) : null}
              {line.after ? <HeadlineText text={text(line.after)} /> : null}
            </Fragment>
          )
        })}
      </BlockTitle>
      {sub ? <p className="sub">{text(sub)}</p> : null}
      {lede ? <p className="b24 stm-l">{text(lede)}</p> : null}
      {cta?.label ? <Cta cta={cta} locale={locale} /> : null}
    </Section>
  )
}
