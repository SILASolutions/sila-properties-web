import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { InsightCard } from '@/blocks/InsightsGrid/Component'
import { insightDate, insightType } from '@/blocks/InsightsGrid/insight-words'
import { mediaImage } from '@/blocks/content'
import { ArrowLink } from '@/design/primitives/ArrowLink'
import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Label } from '@/design/primitives/Label'
import { Media } from '@/design/primitives/Media'
import { Section } from '@/design/primitives/Section'
import { isLocale, type Locale } from '@/i18n/config'
import { getCollection, getGlobal, getStatValues } from '@/lib/cms'
import { getServerSideURL } from '@/lib/get-url'
import { localizePath } from '@/lib/links'
import { docMetadata } from '@/lib/seo/metadata'
import { articleLd, breadcrumbLd, ldJson } from '@/lib/seo/structured-data'
import { decodeSegment, PayloadRedirects } from '@/lib/redirects/PayloadRedirects'
import type { Division, Insight, Person } from '@/payload-types'

import { InsightBody } from './InsightBody'
import { StaffBar } from '@/visual-editor/StaffBar'

type Args = { params: Promise<{ locale: string; slug: string }> }

const pathOf = (slug: string) => `/insights/${slug}`

/** A published insight by its slug. */
const insightBySlug = cache(async (slug: string, locale: Locale) => {
  const [insight] = await getCollection('insights', locale, {
    where: { slug: { equals: decodeURIComponent(slug) } },
    depth: 2,
  })
  return insight ?? null
})

/** Up to three others: sharing a division first, then of the same type, the newest first. */
async function related(insight: Insight, locale: Locale) {
  const all = await getCollection('insights', locale, { sort: '-publishedAt', depth: 1 })
  const divisions = new Set(
    (insight.divisions ?? []).map((d) => (typeof d === 'object' ? d.id : d)),
  )
  const score = (other: Insight) =>
    (other.divisions ?? []).some((d) => divisions.has(typeof d === 'object' ? d.id : d))
      ? 2
      : other.type === insight.type
        ? 1
        : 0
  return all
    .filter((other) => other.id !== insight.id)
    .map((other) => ({ other, score: score(other) }))
    .filter(({ score: s }) => s > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ other }) => other)
}

/**
 * An insight's page (M10, BLUEPRINT §8.3): its type and date, the title in display capitals, the
 * lede, the cover, the body and related insights, in the site's language (rules, t64, b24). No
 * reference design: built from the site's primitives (ADR-0001). Article and BreadcrumbList data.
 */
export default async function InsightPage({ params }: Args) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const insight = await insightBySlug(slug, locale)
  // Not (or no longer) here: an address moved in Admin → Redirects goes on, the rest is a 404.
  if (!insight) return <PayloadRedirects url={`/insights/${decodeSegment(slug)}`} />

  const [strings, settings, stats, others] = await Promise.all([
    getGlobal('module-strings', locale),
    getGlobal('site-settings', locale),
    getStatValues(locale),
    related(insight, locale),
  ])
  const words = strings.insights
  const site = getServerSideURL()
  const listing = localizePath('/insights', locale)
  const url = `${site}${localizePath(pathOf(insight.slug!), locale)}`
  const cover = mediaImage(insight.cover)
  const authors = (insight.authors ?? []).filter((a): a is Person => typeof a === 'object')
  const divisions = (insight.divisions ?? []).filter((d): d is Division => typeof d === 'object')
  const meta = [insightType(insight.type, words), insightDate(insight.publishedAt)].filter(Boolean)
  const byline = [...authors.map((a) => a.name), ...divisions.map((d) => d.name)].join(' · ')

  return (
    <main id="main">
      <script
        type="application/ld+json"
        // Escaped by ldJson, so a title can't close the script.
        dangerouslySetInnerHTML={{
          __html: ldJson([
            articleLd({
              title: insight.title,
              description: insight.excerpt,
              image: cover ? `${site}${cover.url}` : null,
              published: insight.publishedAt ?? insight.createdAt,
              modified: insight.updatedAt,
              authors,
              url,
              siteName: settings.siteName,
              siteUrl: site,
            }),
            breadcrumbLd([
              { name: settings.siteName, url: `${site}${localizePath('/', locale)}` },
              { name: words.allInsights, url: `${site}${listing}` },
              { name: insight.title, url },
            ]),
          ]),
        }}
      />
      <Section grid className="ah" spacingBottom={80}>
        <p className="back">
          <ArrowLink href={listing}>{words.allInsights}</ArrowLink>
        </p>
        {meta.length ? <Label className="lb">{meta.join(' · ')}</Label> : null}
        <h1 className="t64 at">
          <HeadlineText text={insight.title} />
        </h1>
        {insight.excerpt ? <p className="b24 ald">{insight.excerpt}</p> : null}
        {byline ? <p className="b14 m ab">{byline}</p> : null}
        {cover ? <Media image={cover} className="acv" priority sizes="100vw" /> : null}
      </Section>
      <Section grid className="abody" spacingTop="none">
        <InsightBody blocks={insight.body ?? []} stats={stats} locale={locale} />
      </Section>
      {others.length ? (
        <Section grid className="arel" spacingTop={80}>
          <h2 className="cap ar">{words.related}</h2>
          <div className="ig full">
            {others.map((other) => (
              <div key={other.id} className="igc">
                <InsightCard insight={other} words={words} locale={locale} />
              </div>
            ))}
          </div>
        </Section>
      ) : null}
      <StaffBar edit={{ collection: 'insights', id: insight.id }} />
    </main>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const [insight, settings] = await Promise.all([
    insightBySlug(slug, locale),
    getGlobal('site-settings', locale),
  ])
  if (!insight) return { title: settings.siteName }
  return docMetadata({
    meta: insight.meta,
    title: insight.title,
    description: insight.excerpt,
    siteDescription: settings.seo?.description,
    siteName: settings.siteName,
    paths: pathOf(insight.slug!),
    locale,
    type: 'article',
    siteImage: settings.seo?.ogImage,
    // The change time in the address: a changed title gets a new image past caches.
    generatedImage: `/api/og?kind=insights&id=${insight.id}&v=${Date.parse(insight.updatedAt)}`,
  })
}
