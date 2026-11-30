import { NumberedList, pad2 } from '@/design/primitives/NumberedList'
import { revealDelay } from '@/design/primitives/RowList'
import { Section } from '@/design/primitives/Section'
import type { Locale } from '@/i18n/config'
import { cssVars } from '@/lib/css-vars'
import { fill } from '@/lib/links'
import { CompositionSquares } from '@/motion/diagrams/CompositionSquares'
import type { GroupedServicesBlock as GroupedServicesData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader } from '../BlockHeader'
import { type BlockContext, sectionProps } from '../section-props'

const WORDS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
]

/** A count spelled out in English ("three groups"); other languages keep the digits. */
const inWords = (n: number, locale: Locale) => (locale === 'en' && WORDS[n]) || String(n)

/** The reference's IFM services: `.shd` with the composition, then a `.grp` per group. */
export async function GroupedServicesBlock({
  header,
  composition,
  summary,
  countLabel,
  groups,
  section,
  locale,
  isFirst,
}: GroupedServicesData & BlockContext) {
  const text = await blockText(locale)
  const list = (groups ?? []).map((group) => ({
    id: group.id,
    title: text(group.title),
    short: text(group.shortTitle) || text(group.title),
    columns: group.columns ?? 1,
    items: (group.items ?? []).map((item) => text(item.text)),
  }))
  const total = list.reduce((sum, group) => sum + group.items.length, 0)
  const caption = fill(text(summary), {
    services: total,
    groups: list.length,
    groupsInWords: inWords(list.length, locale),
  })

  return (
    <Section {...sectionProps(section)} grid>
      <BlockHeader
        header={header}
        text={text}
        locale={locale}
        isFirst={isFirst}
        aside={
          composition ? (
            <CompositionSquares
              segments={list.map((g) => ({ label: g.short, count: g.items.length }))}
            >
              <p className="t32">{caption}</p>
            </CompositionSquares>
          ) : null
        }
      />
      {list.map((group, i) => (
        <div key={group.id ?? i} className="grp rv" style={cssVars({ '--rd': revealDelay(i) })}>
          <div className="gh">
            <span className="cap ix">{pad2(i + 1)}</span>
            <h3 className="t40">{group.title}</h3>
            <p className="cap">{fill(text(countLabel), { count: group.items.length })}</p>
          </div>
          <NumberedList
            items={group.items}
            columns={group.columns}
            rows={Math.ceil(group.items.length / group.columns)}
          />
        </div>
      ))}
    </Section>
  )
}
