import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Fragment, cache } from 'react'

import { lines } from '@/blocks/content'
import { applyContext } from '@/blocks/CareersApply/apply-context'
import { ApplyForm } from '@/blocks/CareersApply/Component.client'
import { Button } from '@/design/primitives/Button'
import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Label } from '@/design/primitives/Label'
import { Prose } from '@/design/primitives/Prose'
import { Section } from '@/design/primitives/Section'
import { SmartLink } from '@/design/primitives/SmartLink'
import { isLocale, type Locale } from '@/i18n/config'
import { jobPostingLd, ldJson } from '@/lib/careers/job-posting'
import { plainText } from '@/lib/careers/plain-text'
import { getCollection, getGlobal, getStatValues } from '@/lib/cms'
import { getServerSideURL } from '@/lib/get-url'
import { localizePath } from '@/lib/links'
import { docMetadata } from '@/lib/seo/metadata'
import { breadcrumbLd } from '@/lib/seo/structured-data'
import { decodeSegment, PayloadRedirects } from '@/lib/redirects/PayloadRedirects'
import { StaffBar } from '@/visual-editor/StaffBar'

type Args = { params: Promise<{ locale: string; slug: string }> }

/** A job type's words, from Module Strings. */
const TYPE_STRING = {
  'full-time': 'fullTime',
  contract: 'contract',
  internship: 'internship',
} as const

/** An open job by its slug (jobs past their closing date never come back: their read access). */
const jobBySlug = cache(async (slug: string, locale: Locale) => {
  const [job] = await getCollection('jobs', locale, {
    where: { slug: { equals: decodeURIComponent(slug) } },
    depth: 0,
  })
  return job ?? null
})

const pathOf = (slug: string) => `/careers/${slug}`

/**
 * A role's page (M7). The design draws none, so it's built from the design's own parts
 * (ADR-0007):
 * - the page hero's layout (`.pgh`): the breadcrumb, the team as its label, the title in
 *   capitals, city and type as the sub-label, and the facts with Apply at the copy column;
 * - the description in the reading column;
 * - the application on the enquiry band's layout.
 * JobPosting structured data for Google for Jobs, and the breadcrumb's trail.
 */
export default async function JobPage({ params }: Args) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const job = await jobBySlug(slug, locale)
  // Not (or no longer) here: an address moved in Admin → Redirects goes on, the rest is a 404.
  if (!job) return <PayloadRedirects url={`/careers/${decodeSegment(slug)}`} />

  const [strings, ui, settings, stats, context] = await Promise.all([
    getGlobal('module-strings', locale),
    getGlobal('ui-strings', locale),
    getGlobal('site-settings', locale),
    getStatValues(locale),
    applyContext(locale),
  ])
  const words = strings.careers
  const site = getServerSideURL()
  const url = `${site}${localizePath(pathOf(job.slug!), locale)}`
  const date = (value: string) =>
    new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    }).format(new Date(value))
  const type =
    job.type && job.type in TYPE_STRING
      ? words[TYPE_STRING[job.type as keyof typeof TYPE_STRING]]
      : ''
  const where = [job.city, type].filter(Boolean).join(' · ')
  const facts = [
    job.experience ? [words.experience, job.experience] : null,
    job.openings ? [words.openings, String(job.openings)] : null,
  ].filter((fact): fact is [string, string] => Boolean(fact))
  const closes = job.closingDate ? words.closes.replaceAll('{date}', date(job.closingDate)) : ''

  return (
    <main id="main">
      <script
        type="application/ld+json"
        // Escaped by ldJson, so the description can't close the script.
        dangerouslySetInnerHTML={{
          __html: ldJson([
            jobPostingLd(job, { siteName: settings.siteName, siteUrl: site, url }),
            breadcrumbLd([
              { name: ui.project.home, url: `${site}${localizePath('/', locale)}` },
              { name: words.careers, url: `${site}${localizePath('/careers', locale)}` },
              { name: job.title, url },
            ]),
          ]),
        }}
      />
      <Section grid className="pgh jh" spacingTop="none" spacingBottom="none">
        <nav className="lbl bc" aria-label={ui.general.breadcrumb}>
          <SmartLink href={localizePath('/', locale)}>{ui.project.home}</SmartLink>
          <SmartLink href={localizePath('/careers', locale)}>{words.careers}</SmartLink>
          <span aria-current="page">{job.title}</span>
        </nav>
        {job.team ? <Label className="pgh-l">{job.team}</Label> : null}
        <h1 className="t88">
          <HeadlineText text={job.title} />
        </h1>
        {where ? <p className="sub hs">{where}</p> : null}
        <div className="r">
          {facts.length ? (
            <dl className="jm">
              {facts.map(([term, value]) => (
                <div key={term}>
                  <dt className="sub">{term}</dt>
                  <dd className="b18">{value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          <div className="btns">
            <Button href="#apply">{words.apply}</Button>
            {closes ? <p className="b15 jc">{closes}</p> : null}
          </div>
        </div>
      </Section>
      {job.description ? (
        <Section grid className="jd" spacingBottom={120}>
          <Prose className="b18" data={job.description} stats={stats} locale={locale} />
        </Section>
      ) : null}
      <Section theme="ivory" grid className="enq" anchor="apply" label={words.applyLabel}>
        <div className="el">
          <Label>{words.applyLabel}</Label>
          <h2 className="t88">
            {lines(words.applyTitle).map((line, i) => (
              <Fragment key={i}>
                {i ? <br /> : null}
                <HeadlineText text={line} />
              </Fragment>
            ))}
          </h2>
          <p className="b24">{words.applyLede}</p>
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
