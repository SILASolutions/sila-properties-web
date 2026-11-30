import { Label } from '@/design/primitives/Label'
import { Section } from '@/design/primitives/Section'
import { getGlobal } from '@/lib/cms'
import { cx } from '@/lib/cx'
import { fill } from '@/lib/links'
import type { QuoteBandBlock as QuoteBandData } from '@/payload-types'

import { blockText } from '../block-text'
import { Cta } from '../Cta'
import { type BlockContext, sectionProps } from '../section-props'

/** A centred quote (layout.css `.qb`), its marks from UI Strings. */
export async function QuoteBandBlock({
  label,
  quote,
  attribution,
  cta,
  patternStrip,
  section,
  locale,
}: QuoteBandData & BlockContext) {
  const [text, strings] = await Promise.all([blockText(locale), getGlobal('ui-strings', locale)])
  return (
    <Section {...sectionProps(section)} grid className={cx('qb', patternStrip && 'qb-strip')}>
      {label ? <Label>{text(label)}</Label> : null}
      <figure>
        <blockquote className="t56">
          <p>{fill(strings.general.quote, { quote: text(quote) })}</p>
        </blockquote>
        {attribution ? <figcaption className="sub">{text(attribution)}</figcaption> : null}
      </figure>
      <span className="gl" aria-hidden="true" />
      {cta?.label ? <Cta cta={cta} locale={locale} /> : null}
    </Section>
  )
}
