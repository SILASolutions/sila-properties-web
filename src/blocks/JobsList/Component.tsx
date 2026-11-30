import { Section } from '@/design/primitives/Section'
import { localizePath } from '@/lib/links'
import { getCollection, getGlobal } from '@/lib/cms'
import type { Division, JobsListBlock as Data } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { Cta } from '../Cta'
import { type BlockContext, sectionProps } from '../section-props'
import { type BoardJob, JobBoard } from './Component.client'

/** A job type's words, from UI Strings. */
const TYPE_STRING = {
  'full-time': 'fullTime',
  contract: 'contract',
  internship: 'internship',
} as const

const unique = <T,>(items: T[], key: (item: T) => string) => [
  ...new Map(items.map((item) => [key(item), item])).values(),
]

/**
 * Open roles, from Jobs (M9, BLUEPRINT §8.2): the reference's heading, the filters, a row per
 * role linking to its page, and the block's line when there are none. Jobs past their closing
 * date never show (the collection's read access).
 */
export async function JobsListBlock({
  header,
  division,
  limit,
  emptyText,
  emptyCta,
  moreText,
  moreCta,
  section,
  locale,
  isFirst,
  id,
}: Data & BlockContext) {
  const divisionId = typeof division === 'object' ? division?.id : division
  const [text, strings, jobs] = await Promise.all([
    blockText(locale),
    getGlobal('module-strings', locale),
    getCollection('jobs', locale, {
      where: divisionId ? { division: { equals: divisionId } } : undefined,
      sort: '-createdAt',
      depth: 1,
    }),
  ])
  const words = strings.careers
  const typeWords = (type: string | null | undefined) =>
    type && type in TYPE_STRING ? words[TYPE_STRING[type as keyof typeof TYPE_STRING]] : ''
  const board: BoardJob[] = jobs.slice(0, limit ?? 10).map((job) => {
    const jobDivision = typeof job.division === 'object' ? (job.division as Division | null) : null
    return {
      id: job.id,
      title: job.title,
      href: localizePath(`/careers/${job.slug}`, locale),
      division: jobDivision ? String(jobDivision.id) : '',
      city: job.city ?? '',
      type: job.type ?? '',
      meta: [jobDivision?.name, job.city, typeWords(job.type)].filter(Boolean).join(' · '),
    }
  })
  const divisions = unique(
    jobs.flatMap((job) => (typeof job.division === 'object' && job.division ? [job.division] : [])),
    (d) => String(d.id),
  )

  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      {board.length ? (
        <JobBoard
          id={`jobs-${id ?? 'list'}`}
          jobs={board}
          strings={{ noMatch: words.noMatch, viewRole: words.viewRole }}
          filters={{
            division: {
              label: words.filterDivision,
              all: words.allDivisions,
              options: divisions.map((d) => ({ label: d.name, value: String(d.id) })),
            },
            city: {
              label: words.filterCity,
              all: words.allCities,
              options: unique(
                board.filter((job) => job.city),
                (job) => job.city,
              )
                .map((job) => ({ label: job.city, value: job.city }))
                .sort((a, b) => a.label.localeCompare(b.label)),
            },
            type: {
              label: words.filterType,
              all: words.allTypes,
              options: unique(
                board.filter((job) => job.type),
                (job) => job.type,
              ).map((job) => ({
                label: typeWords(job.type),
                value: job.type,
              })),
            },
          }}
        />
      ) : (
        <div className="jl-e full">
          <p className="t28">{text(emptyText)}</p>
          {emptyCta?.label ? <Cta cta={emptyCta} locale={locale} /> : null}
        </div>
      )}
      {moreText ? (
        <div className="jl-m full">
          <p className="b15">{text(moreText)}</p>
          {moreCta?.label ? <Cta cta={moreCta} locale={locale} /> : null}
        </div>
      ) : null}
    </Section>
  )
}
