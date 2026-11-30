import type { Where } from 'payload'

import { Media } from '@/design/primitives/Media'
import { Section } from '@/design/primitives/Section'
import type { Locale } from '@/i18n/config'
import { getCollection, getGlobal } from '@/lib/cms'
import { cx } from '@/lib/cx'
import { localizePath } from '@/lib/links'
import type { Insight, InsightsGridBlock as Data } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { mediaImage } from '../content'
import { type BlockContext, sectionProps } from '../section-props'
import { InsightTabs } from './Component.client'
import { INSIGHT_TYPES, insightDate, type InsightWords, insightType } from './insight-words'

type Words = InsightWords

/**
 * An insight as a card: its cover, type, title, lede and date; the title links to it. A large
 * card (a featured insight on the listing) also says it's featured.
 */
export function InsightCard({
  insight,
  words,
  locale,
  large = false,
}: {
  insight: Insight
  words: Words
  locale: Locale
  large?: boolean
}) {
  const href = localizePath(`/insights/${insight.slug}`, locale)
  return (
    <article className={cx('icd', large && 'ft')}>
      <Media
        image={mediaImage(insight.cover)}
        className="icm"
        sizes={large ? '(min-width: 761px) 66vw, 100vw' : '(min-width: 761px) 33vw, 100vw'}
      />
      <p className="cap ict">
        {[insightType(insight.type, words), large ? words.featured : null]
          .filter(Boolean)
          .join(' · ')}
      </p>
      <h3 className={cx(large ? 't44' : 't32', 'icn')}>
        <a href={href}>{insight.title}</a>
      </h3>
      {insight.excerpt ? <p className="b14 m">{insight.excerpt}</p> : null}
      {insight.publishedAt ? (
        <p className="b12 m">
          <time dateTime={insight.publishedAt}>{insightDate(insight.publishedAt)}</time>
        </p>
      ) : null}
    </article>
  )
}

/**
 * Insights as cards, from Insights (M10, BLUEPRINT §8.3): featured first, then the latest. With
 * type tabs on /insights, where featured cards are also larger; filtered by type or division
 * elsewhere (a division page shows its case studies), in cards of one size. Nothing to show and
 * no line for it: the block renders nothing.
 */
export async function InsightsGridBlock({
  header,
  type,
  division,
  tabs,
  limit,
  emptyText,
  section,
  locale,
  isFirst,
}: Data & BlockContext) {
  const divisionId = typeof division === 'object' ? division?.id : division
  const filters: Where[] = [
    ...(type && type !== 'all' ? [{ type: { equals: type } }] : []),
    ...(divisionId ? [{ divisions: { in: [divisionId] } }] : []),
  ]
  const [text, strings, found] = await Promise.all([
    blockText(locale),
    getGlobal('module-strings', locale),
    getCollection('insights', locale, {
      where: filters.length ? { and: filters } : undefined,
      sort: '-publishedAt',
      depth: 1,
    }),
  ])
  if (!found.length && !emptyText) return null
  const words = strings.insights
  const insights = [...found]
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    .slice(0, limit ?? 6)
  const card = (insight: Insight) => (
    <InsightCard
      insight={insight}
      words={words}
      locale={locale}
      large={Boolean(tabs && insight.featured)}
    />
  )

  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <div className="insights full">
        {!insights.length ? (
          <p className="b14 m nm">{text(emptyText)}</p>
        ) : tabs ? (
          <InsightTabs
            label={words.tabs}
            empty={words.noneOfKind}
            tabs={[
              { value: '', label: words.all },
              ...Object.entries(INSIGHT_TYPES).map(([value, { tab }]) => ({
                value,
                label: words[tab],
              })),
            ]}
            cards={insights.map((insight) => ({
              type: insight.type,
              wide: Boolean(insight.featured),
              node: card(insight),
            }))}
          />
        ) : (
          <div className="ig">
            {insights.map((insight) => (
              <div key={insight.id} className="igc">
                {card(insight)}
              </div>
            ))}
          </div>
        )}
      </div>
    </Section>
  )
}
