import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { doc, mediaImage } from '@/blocks/content'
import { Button } from '@/design/primitives/Button'
import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Label } from '@/design/primitives/Label'
import { Media } from '@/design/primitives/Media'
import { Section } from '@/design/primitives/Section'
import { Slider } from '@/design/primitives/Slider'
import { SmartLink } from '@/design/primitives/SmartLink'
import { isLocale, type Locale } from '@/i18n/config'
import { getCollection, getGlobal } from '@/lib/cms'
import { getServerSideURL } from '@/lib/get-url'
import { fill, localizePath } from '@/lib/links'
import { docMetadata } from '@/lib/seo/metadata'
import { breadcrumbLd, ldJson } from '@/lib/seo/structured-data'
import { decodeSegment, PayloadRedirects } from '@/lib/redirects/PayloadRedirects'
import type { Download, Project, UiString } from '@/payload-types'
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

type ProjectWords = UiString['project']

/** The card's and the hero's kicker: the category's name, then the note ("Saral"). */
export function kickerOf(project: Pick<Project, 'category' | 'kickerNote'>, words: ProjectWords) {
  const category = {
    'city-residences': words.cityResidences,
    'second-homes': words.secondHomes,
    workplaces: words.workplaces,
  }[project.category]
  return [category, project.kickerNote].filter(Boolean).join(' · ')
}

/**
 * A project's page, from its record (BLUEPRINT §7; ADR-0004): the hero with the RERA line, at a
 * glance, the overview, the gallery, the disclaimer and the next project, in the design's order.
 * M5 sets each section to the design (ProjectHero, GlanceRow, ProjectOverview, ProjectGallery,
 * Disclaimer, NextProject); this renders the same content plainly until then.
 */
export default async function ProjectPage({ params }: Args) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const project = await projectBySlug(slug, locale)
  // Not (or no longer) here: an address moved in Admin → Redirects goes on, the rest is a 404.
  if (!project) return <PayloadRedirects url={`/projects/${decodeSegment(slug)}`} />

  const [strings, settings, next] = await Promise.all([
    getGlobal('ui-strings', locale),
    getGlobal('site-settings', locale),
    nextProjectOf(project, locale),
  ])
  const words = strings.project
  const site = getServerSideURL()
  const home = localizePath('/', locale)
  const portfolio = localizePath('/portfolio', locale)
  const url = `${site}${localizePath(pathOf(project.slug!), locale)}`
  const hero = mediaImage(project.heroImage)
  const brochure = doc<Download>(project.brochure)
  const registrations = project.rera?.registrations ?? []
  const gallery = (project.gallery ?? []).flatMap((item) => {
    const image = mediaImage(item.image)
    return image ? [{ image, caption: item.caption, id: item.id }] : []
  })
  const disclaimer = project.disclaimer || settings.disclaimer
  const nextImage = next ? (mediaImage(next.cardImage) ?? mediaImage(next.heroImage)) : null

  return (
    <main id="main">
      <script
        type="application/ld+json"
        // Escaped by ldJson, so a name can't close the script.
        dangerouslySetInnerHTML={{
          __html: ldJson(
            breadcrumbLd([
              { name: words.home, url: `${site}${home}` },
              { name: words.portfolio, url: `${site}${portfolio}` },
              { name: project.name, url },
            ]),
          ),
        }}
      />
      <Section theme="burgundy" grid className="pjh">
        <nav className="lbl full" aria-label={words.portfolio}>
          <SmartLink href={home}>{words.home}</SmartLink>
          <SmartLink href={portfolio}>{words.portfolio}</SmartLink>
          <span aria-current="page">{project.name}</span>
        </nav>
        {hero ? <Media image={hero} className="full" priority sizes="100vw" /> : null}
        <p className="cap full">{kickerOf(project, words)}</p>
        <h1 className="t128 full">{project.name}</h1>
        {project.subtitle ? <p className="t56 full">{project.subtitle}</p> : null}
        {project.lead ? <p className="b24 full">{project.lead}</p> : null}
        {brochure ? (
          <Button href={`/api/download/${brochure.id}`} className="full">
            {words.downloadBrochure}
          </Button>
        ) : null}
        {registrations.map((registration) => (
          <p key={registration.id ?? registration.number} className="b15 full">
            {fill(words.rera, {
              authority: project.rera?.authority ?? '',
              number: [registration.number, registration.label].filter(Boolean).join(' · '),
            })}
          </p>
        ))}
        {project.heroCaption ? <p className="b15 m full">{project.heroCaption}</p> : null}
      </Section>

      {project.glance?.length ? (
        <Section theme="burgundy" grid>
          <Label className="full">{words.atAGlance}</Label>
          <ul className="full">
            {project.glance.map((item) => (
              <li key={item.id ?? item.text} className="t32" data-icon={item.icon}>
                {item.text}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {project.overview?.title || project.overview?.body ? (
        <Section grid>
          <Label className="full">{words.overview}</Label>
          {project.overview.title ? (
            <h2 className="t88 full">
              <HeadlineText text={project.overview.title} />
            </h2>
          ) : null}
          {project.overview.body ? <p className="b24 full">{project.overview.body}</p> : null}
        </Section>
      ) : null}

      {gallery.length ? (
        <Section theme="ivory" grid>
          <Label className="full">{words.closerLook}</Label>
          <h2 className="t88 full">{words.gallery}</h2>
          <p className="b15 full">
            {fill(words.galleryCount, { count: gallery.length, note: project.galleryNote ?? '' })}
          </p>
          <Slider
            className="full"
            kind="gallery"
            labels={{
              region: words.galleryRegion,
              previous: words.previousImage,
              next: words.nextImage,
              counter: words.counter,
            }}
          >
            {gallery.map((item) => (
              <Media
                key={item.id ?? item.image.url}
                image={item.image}
                caption={item.caption ?? undefined}
                className="aspect-[1240/760]"
                sizes="(max-width: 760px) 80vw, 65vw"
              />
            ))}
          </Slider>
        </Section>
      ) : null}

      {disclaimer ? (
        <Section grid spacingTop={80} spacingBottom={80}>
          <Label className="full">{words.disclaimer}</Label>
          <p className="b15 full">{disclaimer}</p>
        </Section>
      ) : null}

      {next?.slug ? (
        <Section theme="burgundy" grid>
          <p className="cap full">{words.nextProject}</p>
          <h2 className="t88 full">{next.name}</h2>
          <p className="b24 full">{next.tagline}</p>
          <Button href={localizePath(pathOf(next.slug), locale)} className="full">
            {words.viewProject}
          </Button>
          {nextImage ? <Media image={nextImage} className="full" sizes="33vw" /> : null}
        </Section>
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
  return docMetadata({
    meta: project.meta,
    title: project.name,
    // Without a description of its own, the project's tagline and place.
    description: [project.tagline, project.city].filter(Boolean).join(', '),
    siteDescription: settings.seo?.description,
    siteName: settings.siteName,
    paths: pathOf(project.slug!),
    locale,
    siteImage: settings.seo?.ogImage,
    // The change time in the address: a changed name gets a new image past caches.
    generatedImage: `/api/og?kind=projects&id=${project.id}&v=${Date.parse(project.updatedAt)}`,
  })
}
