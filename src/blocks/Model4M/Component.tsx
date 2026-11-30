import { Section } from '@/design/primitives/Section'
import { Model4M, type ModelCell } from '@/motion/diagrams/Model4M'
import type { Model4MBlock as Model4MData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { type BlockContext, sectionProps } from '../section-props'

/** The 4M model (`.m4`) beside a stacked heading, as on the Equipment page. */
export async function Model4MBlock({
  header,
  label,
  cells,
  section,
  locale,
  isFirst,
}: Model4MData & BlockContext) {
  const text = await blockText(locale)
  const four = (cells ?? []).map((cell) => ({ word: text(cell.word), text: text(cell.text) }))
  const diagram =
    four.length === 4 ? (
      <Model4M
        label={text(label) || undefined}
        cells={four as [ModelCell, ModelCell, ModelCell, ModelCell]}
      />
    ) : null
  const stacked = (header?.layout ?? 'stacked') === 'stacked'

  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader
        header={header}
        text={text}
        locale={locale}
        isFirst={isFirst}
        aside={stacked ? diagram : undefined}
      />
      {stacked ? null : <div className="full">{diagram}</div>}
    </Section>
  )
}
