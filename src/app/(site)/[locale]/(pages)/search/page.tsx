import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Button } from '@/design/primitives/Button'
import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Label } from '@/design/primitives/Label'
import { Section } from '@/design/primitives/Section'
import { isLocale, type Locale } from '@/i18n/config'
import { getCollection, getGlobal, payloadClient } from '@/lib/cms'
import { localizePath } from '@/lib/links'
import { pagePaths } from '@/lib/page-paths'

type Args = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ q?: string | string[] }>
}

type Kind = 'pages' | 'insights' | 'jobs' | 'projects'

/** Where a result goes, by its kind: a page's own path in this language, or the kind's route. */
async function hrefOf(kind: Kind, id: number, slug: string | null | undefined, locale: Locale) {
  if (kind === 'pages') {
    const paths = await pagePaths(id)
    return paths ? localizePath(paths[locale], locale) : null
  }
  if (!slug) return null
  const base = { insights: '/insights', jobs: '/careers', projects: '/projects' }[kind]
  return localizePath(`${base}/${slug}`, locale)
}

/**
 * /search (M10, BLUEPRINT §8.5): the search index (pages, insights, open jobs and projects) in
 * this language, matched on titles and excerpts, in the reference's styling: the form's field and
 * button, then a row per result. A plain GET form, so it works without scripts.
 */
export default async function SearchPage({ params, searchParams }: Args) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const given = (await searchParams).q
  const q = (Array.isArray(given) ? given[0] : given)?.trim().slice(0, 100) ?? ''
  const words = (await getGlobal('module-strings', locale)).search

  const results: {
    key: string
    kind: Kind
    title: string
    excerpt?: string | null
    href: string
  }[] = []
  if (q) {
    const [found, openJobs] = await Promise.all([
      (await payloadClient()).find({
        collection: 'search',
        locale,
        fallbackLocale: 'en',
        where: { or: [{ title: { like: q } }, { excerpt: { like: q } }] },
        sort: 'kind',
        limit: 40,
        depth: 0,
        overrideAccess: false,
      }),
      getCollection('jobs', locale, { depth: 0 }),
    ])
    const open = new Set(openJobs.map((job) => job.id))
    for (const doc of found.docs) {
      const kind = (doc.kind ?? doc.doc.relationTo) as Kind
      const id = Number(typeof doc.doc.value === 'object' ? doc.doc.value.id : doc.doc.value)
      if (kind === 'jobs' && !open.has(id)) continue
      const href = await hrefOf(kind, id, doc.slug, locale)
      if (href)
        results.push({
          key: doc.id.toString(),
          kind,
          title: doc.title ?? '',
          excerpt: doc.excerpt,
          href,
        })
    }
  }
  const summary = !q
    ? null
    : results.length === 0
      ? words.none
      : results.length === 1
        ? words.one
        : words.many.replaceAll('{count}', String(results.length))

  return (
    <main id="main">
      <Section grid className="sh" spacingBottom={72}>
        <Label className="lb">{words.label}</Label>
        <h1 className="t64 st">
          <HeadlineText text={words.title} />
        </h1>
        <form className="sf" action={localizePath('/search', locale)} method="get" role="search">
          <div className="f">
            <label htmlFor="search-q">{words.field}</label>
            <input
              id="search-q"
              name="q"
              type="search"
              defaultValue={q}
              placeholder={words.placeholder}
              autoComplete="off"
            />
          </div>
          <Button type="submit">{words.submit}</Button>
        </form>
        {summary ? (
          <p className="b14 m sc" role="status">
            {summary.replaceAll('{q}', q)}
          </p>
        ) : null}
      </Section>
      {results.length ? (
        <Section grid className="sr" spacingTop="none">
          <ol className="jl full">
            {results.map((result) => (
              <li key={result.key} className="jr sres">
                <p className="cap">{words[result.kind]}</p>
                <h2 className="t32 jt">
                  <a href={result.href}>{result.title}</a>
                </h2>
                {result.excerpt ? <p className="b14 m">{result.excerpt}</p> : null}
              </li>
            ))}
          </ol>
        </Section>
      ) : null}
    </main>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const [strings, settings] = await Promise.all([
    getGlobal('module-strings', locale),
    getGlobal('site-settings', locale),
  ])
  return {
    title: `${strings.search.label} | ${settings.siteName}`,
    // Result pages aren't for search engines.
    robots: { index: false, follow: true },
  }
}
