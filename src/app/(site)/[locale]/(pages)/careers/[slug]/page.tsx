import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { applyContext } from '@/blocks/CareersApply/apply-context'
import { ApplyForm } from '@/blocks/CareersApply/Component.client'
import { ArrowLink } from '@/design/primitives/ArrowLink'
import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Label } from '@/design/primitives/Label'
import { Prose } from '@/design/primitives/Prose'
import { Section } from '@/design/primitives/Section'
import { isLocale, type Locale } from '@/i18n/config'
import { jobPostingLd, ldJson } from '@/lib/careers/job-posting'
import { plainText } from '@/lib/careers/plain-text'
import { getCollection, getGlobal, getStatValues } from '@/lib/cms'
import { getServerSideURL } from '@/lib/get-url'
import { localizePath } from '@/lib/links'
import { docMetadata } from '@/lib/seo/metadata'
import { decodeSegment, PayloadRedirects } from '@/lib/redirects/PayloadRedirects'
import type { Division } from '@/payload-types'
import { StaffBar } from '@/visual-editor/StaffBar'

type Args = { params: Promise<{ locale: string; slug: string }> }

/** A job type's words, from UI Strings. */
const TYPE_STRING = {
  'full-time': 'fullTime',
  contract: 'contract',
  internship: 'internship',
} as const

/** An open job by its slug (jobs past their closing date never come back: their read access). */
const jobBySlug = cache(async (slug: string, locale: Locale) => {
  const [job] = await getCollection('jobs', locale, {
    where: { slug: { equals: decodeURIComponent(slug) } },
    depth: 1,
  })
  return job ?? null
})

const pathOf = (slug: string) => `/careers/${slug}`

/**
 * A job's page (M9, BLUEPRINT §8.2): the role and its facts, the description, and the
 * application form on the enquiry band's layout; JobPosting structured data for Google for Jobs.
 * No reference design: built from the site's blocks, primitives and tokens (ADR-0001).
 */
export default async function JobPage({ params }: Args) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const job = await jobBySlug(slug, locale)
  // Not (or no longer) here: an address moved in Admin → Redirects goes on, the rest is a 404.
  if (!job) return <PayloadRedirects url={`/careers/${decodeSegment(slug)}`} />

  const [strings, settings, stats, context] = await Promise.all([
    getGlobal('module-strings', locale),
    getGlobal('site-settings', locale),
    getStatValues(locale),
    applyContext(locale),
  ])
  const words = strings.careers
  const division = typeof job.division === 'object' ? (job.division as Division | null) : null
  const site = getServerSideURL()
  const date = (value: string) =>
    new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    }).format(new Date(value))
  const facts = [
    job.city ? [words.city, job.city] : null,
    job.type && job.type in TYPE_STRING
      ? [words.filterType, words[TYPE_STRING[job.type as keyof typeof TYPE_STRING]]]
      : null,
    job.experience ? [words.experience, job.experience] : null,
    job.openings ? [words.openings, String(job.openings)] : null,
  ].filter((fact): fact is [string, string] => Boolean(fact))

  return (
    <main id="main">
      <script
        type="application/ld+json"
        // Escaped by ldJson, so the description can't close the script.
        dangerouslySetInnerHTML={{
          __html: ldJson(
            jobPostingLd(job, {
              siteName: settings.siteName,
              siteUrl: site,
              url: `${site}${localizePath(pathOf(job.slug!), locale)}`,
            }),
          ),
        }}
      />
      <Section grid className="jh" spacingBottom={80}>
        <p className="back">
          <ArrowLink href={localizePath('/careers', locale)}>{words.allRoles}</ArrowLink>
        </p>
        {division ? <Label className="lb">{division.name}</Label> : null}
        <h1 className="t78 jt">
          <HeadlineText text={job.title} />
        </h1>
        <dl className="jm">
          {facts.map(([term, value]) => (
            <div key={term}>
              <dt className="cap">{term}</dt>
              <dd className="b24">{value}</dd>
            </div>
          ))}
        </dl>
        {job.closingDate ? (
          <p className="b14 m jc">{words.closes.replaceAll('{date}', date(job.closingDate))}</p>
        ) : null}
      </Section>
      <Section grid className="jd" spacingTop="none">
        <Prose className="b20 full prose" data={job.description} stats={stats} locale={locale} />
      </Section>
      <Section theme="ivory" grid className="enq" anchor="apply" label={words.applyLabel}>
        <div className="el">
          <Label>{words.applyLabel}</Label>
          <h2 className="t48 lead48">
            <HeadlineText text={words.applyTitle} />
          </h2>
          <p className="b14 m">{words.applyLede}</p>
        </div>
        <ApplyForm context={context} locale={locale} job={job.id} />
      </Section>
      <StaffBar edit={{ collection: 'jobs', id: job.id }} />
    </main>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const [job, settings] = await Promise.all([
    jobBySlug(slug, locale),
    getGlobal('site-settings', locale),
  ])
  if (!job) return { title: settings.siteName }
  return docMetadata({
    meta: job.meta,
    title: job.title,
    description: plainText(job.description, 160),
    siteDescription: settings.seo?.description,
    siteName: settings.siteName,
    paths: pathOf(job.slug!),
    locale,
    siteImage: settings.seo?.ogImage,
    generatedImage: `/api/og?kind=jobs&id=${job.id}&v=${Date.parse(job.updatedAt)}`,
  })
}
