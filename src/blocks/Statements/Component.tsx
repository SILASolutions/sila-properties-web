import { Section } from '@/design/primitives/Section'
import type { StatementsBlock as StatementsData } from '@/payload-types'

import { BlockHeader, headerClass } from '../BlockHeader'
import { blockText } from '../block-text'
import { type BlockContext, sectionProps } from '../section-props'

/** Statements on Ivory Stone cards under a split heading (layout.css `.sts`). */
export async function StatementsBlock({
  header,
  items,
  section,
  locale,
  isFirst,
}: StatementsData & BlockContext) {
  const text = await blockText(locale)
  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <ul className="sts full">
        {(items ?? []).map((item, i) => (
          <li key={item.id ?? i}>
            {item.label ? <p className="cap">{text(item.label)}</p> : null}
            <p className="t32">{text(item.text)}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
