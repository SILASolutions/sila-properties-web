import { NumberedList } from '@/design/primitives/NumberedList'
import { Section } from '@/design/primitives/Section'
import { getCollection } from '@/lib/cms'
import type { NumberedListBlock as NumberedListData } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { Cta } from '../Cta'
import { type BlockContext, sectionProps } from '../section-props'

/** The reference's `ul.nl` in columns, under a heading; the heading's CTA follows the list. */
export async function NumberedListBlock({
  header,
  source,
  items,
  columns,
  rows,
  size,
  section,
  locale,
  isFirst,
}: NumberedListData & BlockContext) {
  const text = await blockText(locale)
  const list =
    source === 'sectors'
      ? (await getCollection('sectors', locale)).map((s) => s.name)
      : source === 'clients'
        ? (await getCollection('clients', locale)).map((c) => c.name)
        : (items ?? []).map((item) => text(item.text))
  // The reference's spacing: 72 frame px under a title, 48 under a label alone.
  const top = header?.title ? 72 : header?.label ? 48 : 0
  const cols = columns ?? 2

  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <NumberedList
        items={list}
        columns={cols}
        rows={rows ?? Math.ceil(list.length / cols)}
        size={size ?? 'b22'}
        className="full"
        style={{ marginTop: `calc(${top} * var(--k))` }}
      />
      {header?.cta?.label ? (
        <Cta
          cta={header.cta}
          locale={locale}
          variant="arrow"
          className="full"
          style={{ marginTop: 'calc(48 * var(--k))' }}
        />
      ) : null}
    </Section>
  )
}
