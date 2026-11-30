import { revealDelay } from '@/design/primitives/RowList'
import { Section } from '@/design/primitives/Section'
import { cssVars } from '@/lib/css-vars'
import { ValueGlyph } from '@/motion/diagrams/ValueGlyph'
import type { ValuesBlock as ValuesData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { type BlockContext, sectionProps } from '../section-props'

/** The reference's `.items.vals`: three values, each with its diagram, under rules. */
export async function ValuesBlock({
  header,
  items,
  section,
  locale,
  isFirst,
}: ValuesData & BlockContext) {
  const text = await blockText(locale)

  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <div className="items vals">
        {(items ?? []).map((item, i) => (
          <div key={item.id ?? i} className="it rv rl" style={cssVars({ '--rd': revealDelay(i) })}>
            <ValueGlyph name={item.diagram} />
            <h3 className="b24">{text(item.title)}</h3>
            {item.text ? <p className="b14 m">{text(item.text)}</p> : null}
          </div>
        ))}
      </div>
    </Section>
  )
}
