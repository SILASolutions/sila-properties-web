import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache, Fragment, type ReactNode } from 'react'

import { doc, mediaImage } from '@/blocks/content'
import { divisionHref } from '@/blocks/division-href'
import { InsightCard } from '@/blocks/InsightsGrid/Component'
import { ArrowLink } from '@/design/primitives/ArrowLink'
import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Label } from '@/design/primitives/Label'
import { Media } from '@/design/primitives/Media'
import { Section } from '@/design/primitives/Section'
import { isLocale, type Locale } from '@/i18n/config'
import { getCollection, getGlobal } from '@/lib/cms'
import { getServerSideURL } from '@/lib/get-url'
import { localizePath } from '@/lib/links'
import { docMetadata } from '@/lib/seo/metadata'
import { breadcrumbLd, ldJson } from '@/lib/seo/structured-data'
import { decodeSegment, PayloadRedirects } from '@/lib/redirects/PayloadRedirects'
import type { Client, Division, Insight, Project, Sector } from '@/payload-types'
import { StaffBar } from '@/visual-editor/StaffBar'

type Args = { params: Promise<{ locale: string; slug: string }> }

const pathOf = (slug: string) => `/projects/${slug}`

/** A published project by its slug. */
const projectBySlug = cache(async (slug: string, locale: Locale) => {
  const [project] = await getCollection('projects', locale, {
    where: { slug: { equals: decodeURIComponent(slug) } },
    sort: 'name',
    depth: 2,
  })
  return project ?? null
})

/** Its case study: the one it names, or else the newest case study that names it. */
async function caseStudyOf(project: Project, locale: Locale): Promise<Insight | null> {
  const named = doc<Insight>(project.caseStudy)
  if (named) return named
  const [naming] = await getCollection('insights', locale, {
    where: { and: [{ type: { equals: 'case-study' } }, { projects: { in: [project.id] } }] },
    sort: '-publishedAt',
    depth: 1,
  })
  return naming ?? null
}

/**
 * A project's page (M11, BLUEPRINT §8.4): its sector, its name in display capitals, the facts
 * (client, place, sector and the services delivered, which link to their divisions), the photo,
 * the summary and its case study. No reference design: built like a job's page (ADR-0001), with
 * BreadcrumbList data.
 */
export default async function ProjectPage({ params }: Args) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const project = await projectBySlug(slug, locale)
  // Not (or no longer) here: an address moved in Admin → Redirects goes on, the rest is a 404.
  if (!project) return <PayloadRedirects url={`/projects/${decodeSegment(slug)}`} />

  const [strings, modules, settings, caseStudy] = await Promise.all([
    getGlobal('ui-strings', locale),
    getGlobal('module-strings', locale),
    getGlobal('site-settings', locale),
    caseStudyOf(project, locale),
  ])
  const words = strings.projects
  const site = getServerSideURL()
  const listing = localizePath('/projects', locale)
  const url = `${site}${localizePath(pathOf(project.slug!), locale)}`
  const sector = doc<Sector>(project.sector)
  const client = doc<Client>(project.client)
  const divisions = (project.divisions ?? []).filter((d): d is Division => typeof d === 'object')
  const place = [project.city, project.state].filter(Boolean).join(', ')
  const services: ReactNode = divisions.map((division, i) => (
    <Fragment key={division.id}>
      {i ? ', ' : null}
      <a href={divisionHref(division, locale)}>{division.name}</a>
    </Fragment>
  ))
  const candidates: ([string, ReactNode] | null)[] = [
    client ? [words.client, client.name] : null,
    place ? [words.location, place] : null,
    sector ? [words.sector, sector.name] : null,
    divisions.length ? [words.services, services] : null,
  ]
  const facts = candidates.filter((fact): fact is [string, ReactNode] => fact !== null)
  const photo = mediaImage(project.photo)

  return (
    <main id="main">
      <script
        type="application/ld+json"
        // Escaped by ldJson, so a name can't close the script.
        dangerouslySetInnerHTML={{
          __html: ldJson(
            breadcrumbLd([
              { name: settings.siteName, url: `${site}${localizePath('/', locale)}` },
              { name: words.allProjects, url: `${site}${listing}` },
              { name: project.name, url },
            ]),
          ),
        }}
      />
      <Section grid className="prh" spacingBottom={72}>
        <p className="back">
          <ArrowLink href={listing}>{words.allProjects}</ArrowLink>
        </p>
        {sector ? <Label className="lb">{sector.name}</Label> : null}
        <h1 className="t78 prt">
          <HeadlineText text={project.name} />
        </h1>
        {facts.length ? (
          <dl className="jm">
            {facts.map(([term, value]) => (
              <div key={term}>
                <dt className="cap">{term}</dt>
                <dd className="b24">{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </Section>
      {photo || project.summary ? (
        <Section grid className="prb" spacingTop="none">
          {photo ? <Media image={photo} className="prp" priority sizes="100vw" /> : null}
          {project.summary ? <p className="b24 prs">{project.summary}</p> : null}
        </Section>
      ) : null}
      {caseStudy ? (
        <Section grid className="prc" spacingTop={72}>
          <h2 className="cap ar">{words.caseStudy}</h2>
          <div className="ig full">
            <div className="igc">
              <InsightCard insight={caseStudy} words={modules.insights} locale={locale} />
            </div>
          </div>
        </Section>
      ) : null}
      <StaffBar edit={{ collection: 'projects', id: project.id }} />
    </main>
  )
}

/**
 * A project's description when it has no summary: its name, client, sector and place, then the
 * site's own description, so each project's reads differently and in full.
 */
function projectFacts(project: Project, siteDescription?: string | null): string {
  const nameOf = (value: unknown) =>
    value && typeof value === 'object' && 'name' in value ? String(value.name ?? '') : ''
  const place = [project.city, project.state].filter(Boolean).join(', ')
  const facts = [project.name, nameOf(project.client), nameOf(project.sector), place]
    .filter(Boolean)
    .join(' · ')
  return [facts, siteDescription].filter(Boolean).join('. ')
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const [project, settings] = await Promise.all([
    projectBySlug(slug, locale),
    getGlobal('site-settings', locale),
  ])
  if (!project) return { title: settings.siteName }
  return docMetadata({
    meta: project.meta,
    title: project.name,
    // Without a summary, the project's own facts: its client, sector and place.
    description: project.summary || projectFacts(project, settings.seo?.description),
    siteDescription: settings.seo?.description,
    siteName: settings.siteName,
    paths: pathOf(project.slug!),
    locale,
    siteImage: settings.seo?.ogImage,
    // The change time in the address: a changed name gets a new image past caches.
    generatedImage: `/api/og?kind=projects&id=${project.id}&v=${Date.parse(project.updatedAt)}`,
  })
}
