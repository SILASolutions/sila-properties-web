import { Fragment } from 'react'

import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Label } from '@/design/primitives/Label'
import { revealDelay } from '@/design/primitives/RowList'
import { Section } from '@/design/primitives/Section'
import { cssVars } from '@/lib/css-vars'
import type { CareersApplyBlock as Data } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockTitle } from '../BlockTitle'
import { lines } from '../content'
import { type BlockContext, sectionProps } from '../section-props'
import { applyContext } from './apply-context'
import { ApplyForm } from './Component.client'

/**
 * The careers application on a band (M7): the enquiry band's layout (`.enq`), the heading
 * centred over the form, three fields to a row. The form's words are Module Strings' (Careers).
 */
export async function CareersApplyBlock({
  label,
  title,
  body,
  section,
  locale,
  isFirst,
}: Data & BlockContext) {
  const [text, context] = await Promise.all([blockText(locale), applyContext(locale)])
  const settings = sectionProps(section)
  const rd = (i: number) => cssVars({ '--rd': revealDelay(i) })

  return (
    <Section
      {...settings}
      anchor={settings.anchor || 'apply'}
      grid
      className="enq"
      label={text(label) || undefined}
    >
      <div className="el">
        {label ? <Label className="rv">{text(label)}</Label> : null}
        <BlockTitle isFirst={isFirst} className="t88 rv" style={rd(1)}>
          {lines(text(title)).map((line, i) => (
            <Fragment key={i}>
              {i ? <br /> : null}
              <HeadlineText text={line} />
            </Fragment>
          ))}
        </BlockTitle>
        {body ? (
          <p className="b24 rv" style={rd(2)}>
            {text(body)}
          </p>
        ) : null}
      </div>
      <ApplyForm context={context} locale={locale} buttonVariant="outline" />
    </Section>
  )
}
