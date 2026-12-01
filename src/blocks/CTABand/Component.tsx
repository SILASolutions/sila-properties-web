import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Section } from '@/design/primitives/Section'
import type { CTABandBlock as CTABandData } from '@/payload-types'

import { blockText } from '../block-text'
import { Cta } from '../Cta'
import { type BlockContext, sectionProps } from '../section-props'

/** The reference's `.ctab`: a 48 frame px headline over eight columns, buttons below. */
export async function CTABandBlock({
  headline,
  ctas,
  section,
  locale,
}: CTABandData & BlockContext) {
  const text = await blockText(locale)
  return (
    <Section {...sectionProps(section)} grid className="ctab">
      <p className="t48 lead48">
        <HeadlineText text={text(headline)} />
      </p>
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
