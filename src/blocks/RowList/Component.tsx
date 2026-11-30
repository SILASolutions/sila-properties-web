import { RowList } from '@/design/primitives/RowList'
import { Section } from '@/design/primitives/Section'
import { cssVars } from '@/lib/css-vars'
import type { RowListBlock as RowListData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { type BlockContext, sectionProps } from '../section-props'

/** The reference's `.rows` under a stacked or split heading. */
export async function RowListBlock({
  header,
  rows,
  section,
  locale,
  isFirst,
}: RowListData & BlockContext) {
  const text = await blockText(locale)
  const split = headerClass(header) === 'split'

  return (
    <Section {...sectionProps(section)} grid className={split ? 'split' : undefined}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <RowList
        className={split ? 'full mtv' : 'full'}
        // Under a split heading the reference's rows sit 107 frame px down, and 24 on phones: its
        // only such list (Approach's technology band) takes the band's `--mm: 24`.
        style={split ? cssVars({ '--mt': 107, '--mm': 24 }) : undefined}
        rows={(rows ?? []).map((row) => ({
          title: text(row.title),
          text: text(row.text) || undefined,
        }))}
      />
    </Section>
  )
}
