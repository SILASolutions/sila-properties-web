import { Section } from '@/design/primitives/Section'
import type { ThankYouBlock as ThankYouData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockTitle } from '../BlockTitle'
import { Cta } from '../Cta'
import { type BlockContext, sectionProps } from '../section-props'

/** The thank-you screen (layout.css `.ty`): the copper square over the title, a line, buttons. */
export async function ThankYouBlock({
  title,
  body,
  ctas,
  section,
  locale,
  isFirst,
}: ThankYouData & BlockContext) {
  const text = await blockText(locale)
  return (
    <Section {...sectionProps(section)} grid className="ty">
      <span className="ty-sq" aria-hidden="true" />
      <BlockTitle isFirst={isFirst} className="t128">
        {text(title)}
      </BlockTitle>
      {body ? <p className="b24">{text(body)}</p> : null}
      {ctas?.length ? (
        <div className="btns">
          {ctas.map((item, i) => (
            <Cta key={item.id ?? i} cta={item.cta} locale={locale} />
          ))}
        </div>
      ) : null}
    </Section>
  )
}
