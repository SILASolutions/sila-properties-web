import { Label } from '@/design/primitives/Label'
import { revealDelay } from '@/design/primitives/RowList'
import { Section } from '@/design/primitives/Section'
import { getGlobal } from '@/lib/cms'
import { cssVars } from '@/lib/css-vars'
import type { ContactBlock as ContactData, Form } from '@/payload-types'

import { blockText } from '../block-text'
import { doc } from '../content'
import { EnquiryForm, formContext } from '../EnquiryBand/EnquiryForm'
import { type BlockContext, sectionProps } from '../section-props'

/**
 * The reference's contact body (`.c-wrap`): the office on the left with the careers note under
 * it, the enquiry form on the right. A `?division=` in the URL preselects the form (M8).
 */
export async function ContactBlockBlock({
  officeLabel,
  address,
  formLabel,
  intro,
  form,
  careersLabel,
  careersText,
  section,
  locale,
}: ContactData & BlockContext) {
  const text = await blockText(locale)
  const office = text(address) || (await getGlobal('site-settings', locale)).contact?.address || ''
  const formDoc = doc<Form>(form)
  const context = formDoc ? await formContext(formDoc, locale) : null
  const rd = (i: number) => cssVars({ '--rd': revealDelay(i) })

  return (
    <Section {...sectionProps(section)} grid className="c-wrap">
      <div className="c-l">
        {officeLabel ? <Label className="rv">{text(officeLabel)}</Label> : null}
        <p className="t40 rv" style={rd(1)}>
          {office}
        </p>
      </div>
      {formDoc && context ? (
        <EnquiryForm
          form={formDoc}
          context={context}
          variant="contact"
          locale={locale}
          intro={
            <>
              {formLabel ? <Label>{text(formLabel)}</Label> : null}
              {intro ? <p className="b24 intro">{text(intro)}</p> : null}
            </>
          }
        />
      ) : null}
      {careersLabel || careersText ? (
        <div className="c-car">
          {careersLabel ? <Label>{text(careersLabel)}</Label> : null}
          {careersText ? <p className="b14 m">{text(careersText)}</p> : null}
        </div>
      ) : null}
    </Section>
  )
}
