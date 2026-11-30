import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Label } from '@/design/primitives/Label'
import { revealDelay } from '@/design/primitives/RowList'
import { Section } from '@/design/primitives/Section'
import { cssVars } from '@/lib/css-vars'
import type { EnquiryBandBlock as EnquiryBandData, Form } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockTitle } from '../BlockTitle'
import { doc, lines } from '../content'
import { type BlockContext, sectionProps } from '../section-props'
import { EnquiryForm, formContext } from './EnquiryForm'

/** The reference's `.enq`: the title and line on five columns, the quick form on six. */
export async function EnquiryBandBlock({
  label,
  title,
  body,
  form,
  division,
  buttonLabel,
  section,
  locale,
  isFirst,
}: EnquiryBandData & BlockContext) {
  const text = await blockText(locale)
  const settings = sectionProps(section)
  const formDoc = doc<Form>(form)
  const context = formDoc ? await formContext(formDoc, locale) : null
  const rd = (i: number) => cssVars({ '--rd': revealDelay(i) })

  return (
    <Section {...settings} grid className="enq" label={text(label) || undefined}>
      <div className="el">
        {label ? <Label className="rv">{text(label)}</Label> : null}
        <BlockTitle isFirst={isFirst} className="t48 lead48 rv" style={rd(1)}>
          <HeadlineText text={lines(text(title)).join(' ')} />
        </BlockTitle>
        {body ? (
          <p className="b14 m rv" style={rd(2)}>
            {text(body)}
          </p>
        ) : null}
      </div>
      {formDoc && context ? (
        <EnquiryForm
          form={formDoc}
          context={context}
          variant="quick"
          locale={locale}
          preselect={division ?? undefined}
          buttonLabel={text(buttonLabel)}
          buttonVariant={settings.theme === 'cotton' ? 'ink' : 'light'}
        />
      ) : null}
    </Section>
  )
}
