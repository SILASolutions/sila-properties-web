import { revealDelay } from '@/design/primitives/RowList'
import { Section } from '@/design/primitives/Section'
import { cssVars } from '@/lib/css-vars'
import type { CitiesStripBlock as CitiesData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { type BlockContext, sectionProps } from '../section-props'

/**
 * The reference's `.cities`: deployment cities in a row, each with a square that pops in, the
 * first in orange. A list, so screen readers hear the cities as one.
 */
export async function CitiesStripBlock({
  header,
  label,
  cities,
  section,
  locale,
  isFirst,
}: CitiesData & BlockContext) {
  const text = await blockText(locale)
  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <ul
        className="cities b20 rv"
        data-fx=""
        aria-label={text(label) || undefined}
        style={cssVars({ '--rd': revealDelay(0) })}
      >
        {(cities ?? []).map((city, i) => (
          <li key={city.id ?? i} style={cssVars({ '--d': `${i * 80}ms` })}>
            {text(city.name)}
          </li>
        ))}
      </ul>
    </Section>
  )
}
