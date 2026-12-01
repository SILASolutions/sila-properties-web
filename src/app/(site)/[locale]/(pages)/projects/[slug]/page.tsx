import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { doc, mediaImage } from '@/blocks/content'
import { EnquiryBandBlock } from '@/blocks/EnquiryBand/Component'
import {
  GlanceRow,
  NextProject,
  ProjectDisclaimer,
  ProjectGallery,
  ProjectHero,
  ProjectOverview,
} from '@/blocks/project/sections'
import { isLocale, type Locale } from '@/i18n/config'
import { getCollection, getGlobal } from '@/lib/cms'
import { getServerSideURL } from '@/lib/get-url'
import { localizePath } from '@/lib/links'
import { docMetadata } from '@/lib/seo/metadata'
import { projectLd, reraLine, registrationsOf } from '@/blocks/project/project-ld'
import { breadcrumbLd, ldJson } from '@/lib/seo/structured-data'
import { decodeSegment, PayloadRedirects } from '@/lib/redirects/PayloadRedirects'
import type { Download, Project } from '@/payload-types'
import { StaffBar } from '@/visual-editor/StaffBar'

type Args = { params: Promise<{ locale: string; slug: string }> }

const pathOf = (slug: string) => `/projects/${slug}`

/** A published project by its slug. */
const projectBySlug = cache(async (slug: string, locale: Locale) => {
  const [project] = await getCollection('projects', locale, {
    where: { slug: { equals: decodeURIComponent(slug) } },
    sort: 'order',
    depth: 2,
  })
  return project ?? null
})

/** The project after this one in the Portfolio's order, wrapping round to the first. */
async function nextProjectOf(project: Project, locale: Locale): Promise<Project | null> {
  const all = await getCollection('projects', locale, { sort: 'order', depth: 1 })
  if (all.length < 2) return null
  const i = all.findIndex((p) => p.id === project.id)
  return all[(i + 1) % all.length] ?? null
}

/** The enquiry form the project pages end with (the form-builder form "Enquiry"). */
async function enquiryForm(locale: Locale) {
  const [form] = await getCollection('forms', locale, {
    where: { title: { equals: 'Enquiry' } },
    depth: 1,
  })
  return form ?? null
}

/**
 * A project's page, from its record, in the design's order (docs/DESIGN_INVENTORY.md, "Project
 * pages"; ADR-0004, ADR-0005): the hero with its RERA line, at a glance, the overview, the
 * gallery, the disclaimer, the next project, and the enquiry form with this project chosen.
 */
export default async function ProjectPage({ params }: Args) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const project = await projectBySlug(slug, locale)
  // Not (or no longer) here: an address moved in Admin → Redirects goes on, the rest is a 404.
  if (!project) return <PayloadRedirects url={`/projects/${decodeSegment(slug)}`} />

  const [strings, settings, next, form] = await Promise.all([
    getGlobal('ui-strings', locale),
    getGlobal('site-settings', locale),
    nextProjectOf(project, locale),
    enquiryForm(locale),
  ])
  const words = strings.project
  const site = getServerSideURL()
  const url = `${site}${localizePath(pathOf(project.slug!), locale)}`
  const brochure = doc<Download>(project.brochure)
  const hero = mediaImage(project.heroImage)
  const absolute = (address: string) => (address.startsWith('/') ? `${site}${address}` : address)
  const gallery = (project.gallery ?? []).flatMap((item) => {
    const image = mediaImage(item.image)
    return image ? [{ image, caption: item.caption, id: item.id }] : []
  })

  return (
    <main id="main">
      <script
        type="application/ld+json"
        // Escaped by ldJson, so a name can't close the script.
        dangerouslySetInnerHTML={{
          __html: ldJson([
            projectLd(project, { url, image: hero ? absolute(hero.url) : null }),
            breadcrumbLd([
              { name: words.home, url: `${site}${localizePath('/', locale)}` },
              { name: words.portfolio, url: `${site}${localizePath('/portfolio', locale)}` },
              { name: project.name, url },
            ]),
          ]),
        }}
      />
      <ProjectHero
        project={project}
        words={words}
        locale={locale}
        hero={hero}
        brochureHref={brochure ? `/api/download/${brochure.id}` : null}
        breadcrumb={strings.general.breadcrumb}
      />
      <GlanceRow project={project} words={words} />
      <ProjectOverview project={project} words={words} />
      <ProjectGallery project={project} words={words} images={gallery} />
      <ProjectDisclaimer text={project.disclaimer || settings.disclaimer || ''} words={words} />
      {next ? (
        <NextProject
          project={next}
          words={words}
          locale={locale}
          photo={mediaImage(next.cardImage) ?? mediaImage(next.heroImage)}
        />
      ) : null}
      {form ? (
        <EnquiryBandBlock
          blockType="enquiryBand"
          label={words.enquiryLabel}
          title={words.enquiryTitle}
          body={words.enquiryBody}
          form={form}
          division={project.slug}
          buttonLabel={null}
          section={{ theme: 'ivory', spacingTop: '160', spacingBottom: '120' }}
          locale={locale}
          isFirst={false}
        />
      ) : null}
      <StaffBar edit={{ collection: 'projects', id: project.id }} />
    </main>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const [project, settings] = await Promise.all([
    projectBySlug(slug, locale),
    getGlobal('site-settings', locale),
  ])
  if (!project) return { title: settings.siteName }
  // Its own description, else the tagline and its place (unless the tagline names it); then its
  // RERA registration, which the law asks every advertisement of a project to carry (ADR-0008),
  // unless the text already has it.
  const place = project.city && !project.tagline?.includes(project.city) ? project.city : undefined
  const text = project.meta?.description || [project.tagline, place].filter(Boolean).join(', ')
  const rera = reraLine(project)
  const numbers = registrationsOf(project).map((item) => item.number)
  const description =
    rera && !numbers.every((number) => text.includes(number))
      ? [text, rera].filter(Boolean).join('. ')
      : text
  return docMetadata({
    meta: { ...project.meta, description },
    title: project.name,
    description,
    siteDescription: settings.seo?.description,
    siteName: settings.siteName,
    paths: pathOf(project.slug!),
    locale,
    siteImage: settings.seo?.ogImage,
    // The change time in the address: a changed name gets a new image past caches.
    generatedImage: `/api/og?kind=projects&id=${project.id}&v=${Date.parse(project.updatedAt)}`,
  })
}
