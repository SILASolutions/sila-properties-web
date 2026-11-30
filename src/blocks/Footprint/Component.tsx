import { revealDelay } from '@/design/primitives/RowList'
import { Section } from '@/design/primitives/Section'
import { cssVars } from '@/lib/css-vars'
import type { FootprintBlock as FootprintData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { resolveFigure } from '../figures'
import { type BlockContext, sectionProps } from '../section-props'

/** The reference's footprint band: the heading, then `.glgrid` figures under rules. */
export async function FootprintBlock({
  header,
  figures,
  section,
  locale,
  isFirst,
}: FootprintData & BlockContext) {
  const text = await blockText(locale)
  const items = (figures ?? []).map((f, i) => resolveFigure(f, text, i)).filter((f) => f !== null)

  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <div className="glgrid">
        {items.map((figure, i) => (
          <div key={figure.key} className="gs rv" style={cssVars({ '--rd': revealDelay(i) })}>
            <p className="f64" data-cu={figure.countUp ? '' : undefined}>
              {figure.value}
            </p>
            <p className="b14 m">{figure.label}</p>
          </div>
        ))}
      </div>
    </Section>
  )
}
