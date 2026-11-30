import { Section } from '@/design/primitives/Section'
import { cx } from '@/lib/cx'
import { localizePath } from '@/lib/links'
import { getCollection, getGlobal } from '@/lib/cms'
import type { JobsListBlock as Data } from '@/payload-types'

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
 * Open roles, from Jobs (reference/v7 d-careers-1, M7): the heading, a row per role linking to
 * its page, the panel when there are none, and the line under the list. Filters only when the
 * block asks for them. Jobs past their closing date never show (the collection's read access).
 */
export async function JobsListBlock({
  header,
  limit,
  filters,
  emptyText,
  emptyCta,
  moreText,
  moreCta,
  section,
  locale,
  isFirst,
  id,
}: Data & BlockContext) {
  const [text, strings, jobs] = await Promise.all([
    blockText(locale),
    getGlobal('module-strings', locale),
    getCollection('jobs', locale, { sort: '-createdAt', depth: 0 }),
  ])
  const words = strings.careers
  const typeWords = (type: string | null | undefined) =>
    type && type in TYPE_STRING ? words[TYPE_STRING[type as keyof typeof TYPE_STRING]] : ''
  const board: BoardJob[] = jobs.slice(0, limit ?? 10).map((job) => ({
    id: job.id,
    title: job.title,
    href: localizePath(`/careers/${job.slug}`, locale),
    team: job.team ?? '',
    city: job.city ?? '',
    type: job.type ?? '',
    meta: [job.city ?? '', typeWords(job.type)].filter(Boolean),
  }))
  const choices = (key: 'team' | 'city') =>
    unique(
      board.filter((job) => job[key]),
      (job) => job[key],
    )
      .map((job) => ({ label: job[key], value: job[key] }))
      .sort((a, b) => a.label.localeCompare(b.label))

  return (
    <Section {...sectionProps(section)} grid className={cx(headerClass(header), 'jls')}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      {board.length ? (
        <JobBoard
          id={`jobs-${id ?? 'list'}`}
          jobs={board}
          strings={{ noMatch: words.noMatch, apply: words.apply }}
          filters={
            filters
              ? {
                  team: { label: words.filterTeam, all: words.allTeams, options: choices('team') },
                  city: { label: words.filterCity, all: words.allCities, options: choices('city') },
                  type: {
                    label: words.filterType,
                    all: words.allTypes,
                    options: unique(
                      board.filter((job) => job.type),
                      (job) => job.type,
                    ).map((job) => ({ label: typeWords(job.type), value: job.type })),
                  },
                }
              : undefined
          }
        />
      ) : (
        <div className="jl-e full">
          <p className="t32">{text(emptyText)}</p>
          {emptyCta?.label ? <Cta cta={emptyCta} locale={locale} /> : null}
        </div>
      )}
      {moreText ? (
        <div className="jl-m full">
          <p className="b18">{text(moreText)}</p>
          {moreCta?.label ? <Cta cta={moreCta} locale={locale} /> : null}
        </div>
      ) : null}
    </Section>
  )
}
