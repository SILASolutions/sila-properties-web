import { Button } from '@/design/primitives/Button'
import { HeadlineText } from '@/design/primitives/HeadlineText'
import { Label } from '@/design/primitives/Label'
import { Media, type MediaImage } from '@/design/primitives/Media'
import { Section } from '@/design/primitives/Section'
import { Slider } from '@/design/primitives/Slider'
import { SmartLink } from '@/design/primitives/SmartLink'
import { GLANCE_ICON_PATHS } from '@/design/icons/glance'
import type { Locale } from '@/i18n/config'
import { fill, localizePath } from '@/lib/links'
import type { Project } from '@/payload-types'

import { kickerOf, type ProjectWords } from '../project-words'

/**
 * A project's page, section by section (docs/DESIGN_INVENTORY.md, "Project pages"; ADR-0004,
 * ADR-0005): each draws from the project's record. The route puts them in the design's order.
 */

type Base = { project: Project; words: ProjectWords; locale: Locale }

/** A gallery's frames: the design's galleries hold six (reference/v7 gal-*). */
const GALLERY_FRAMES = 6

/** The hero (projects.css `.pjh`): the photo fading to Burgundy, the copy at the bottom left. */
export function ProjectHero({
  project,
  words,
  locale,
  hero,
  brochureHref,
  breadcrumb,
}: Base & {
  hero: MediaImage | null
  brochureHref: string | null
  /** The breadcrumb's name for screen readers (UI Strings). */
  breadcrumb: string
}) {
  const registrations = project.rera?.registrations ?? []
  return (
    <Section theme="burgundy" grid spacingTop="none" spacingBottom="none" className="pjh">
      {hero ? <Media image={hero} className="pjh-ph" priority sizes="100vw" /> : null}
      <nav className="lbl bc pjh-bc" aria-label={breadcrumb}>
        <SmartLink href={localizePath('/', locale)}>{words.home}</SmartLink>
        <SmartLink href={localizePath('/portfolio', locale)}>{words.portfolio}</SmartLink>
        <span aria-current="page">{project.name}</span>
      </nav>
      <div className="pjh-c">
        <p className="cap pjh-k">{kickerOf(project, words)}</p>
        <h1 className="t128">{project.name}</h1>
        <span className="gl" aria-hidden="true" />
        {project.subtitle ? <p className="t56">{project.subtitle}</p> : null}
        {project.lead ? <p className="b24 pjh-l">{project.lead}</p> : null}
        {brochureHref ? (
          <div className="btns">
            <Button
              href={brochureHref}
              event={{ name: 'brochure_download', item: project.slug ?? undefined }}
            >
              {words.downloadBrochure}
            </Button>
          </div>
        ) : null}
      </div>
      <div className="pjh-r b15">
        {registrations.map((registration) => (
          <p key={registration.id ?? registration.number}>
            {fill(words.rera, {
              authority: project.rera?.authority ?? '',
              number: [registration.number, registration.label].filter(Boolean).join(' · '),
            })}
          </p>
        ))}
        {project.heroCaption ? <p className="m">{project.heroCaption}</p> : null}
      </div>
    </Section>
  )
}

/** At a glance (projects.css `.pjg`): a rule, an icon in Fired Clay and the fact, per column. */
export function GlanceRow({ project, words }: Omit<Base, 'locale'>) {
  const items = project.glance ?? []
  if (!items.length) return null
  return (
    <Section theme="burgundy" grid spacingTop="none" spacingBottom="none" className="pjg">
      <Label className="full">{words.atAGlance}</Label>
      <ul
        className="full"
        style={{ gridTemplateColumns: `repeat(${Math.max(items.length, 4)}, 1fr)` }}
      >
        {items.map((item) => (
          <li key={item.id ?? item.text}>
            <svg viewBox="0 -960 960 960" aria-hidden="true">
              <path d={GLANCE_ICON_PATHS[item.icon]} />
            </svg>
            <p className="t32">{item.text}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}

/** The overview (projects.css `.pjo`): the label, the gradient line, the title and the body. */
export function ProjectOverview({ project, words }: Omit<Base, 'locale'>) {
  const { title, body } = project.overview ?? {}
  if (!title && !body) return null
  return (
    <Section grid className="pjo">
      <Label className="full">{words.overview}</Label>
      <span className="gl full" aria-hidden="true" />
      {title ? (
        <h2 className="t88 full">
          <HeadlineText text={title} />
        </h2>
      ) : null}
      {body ? <p className="b24 full">{body}</p> : null}
    </Section>
  )
}

/** The gallery (projects.css `.pjy`): the heading, the count and note, then the slider. */
export function ProjectGallery({
  project,
  words,
  images,
}: Omit<Base, 'locale'> & {
  images: { image: MediaImage; caption?: string | null; id?: string | null }[]
}) {
  // Until its renders come, a project's gallery still shows, its frames on the lattice with
  // "Render to follow", as the design draws Nine Kemps Corner's and The Collective's.
  if (!images.length && !project.galleryNote) return null
  const placeholders = Math.max(0, GALLERY_FRAMES - images.length)
  const note = project.galleryNote ?? ''
  const count = !images.length
    ? note
    : fill(images.length === 1 ? words.galleryCountOne : words.galleryCount, {
        count: images.length,
        note,
      })
  return (
    <Section theme="ivory" grid className="pjy">
      <Label className="full">{words.closerLook}</Label>
      <h2 className="t88">{words.gallery}</h2>
      <p className="b15 pjy-n">{count}</p>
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
        {[
          ...images.map((item) => (
            <Media
              key={item.id ?? item.image.url}
              image={item.image}
              caption={item.caption ?? undefined}
              className="pjy-s"
              sizes="(max-width: 760px) 80vw, 65vw"
            />
          )),
          ...Array.from({ length: placeholders }, (_, i) => (
            <div key={`tbc-${i}`} className="pjy-s pfg-tbc">
              <span className="cap">{words.renderToFollow}</span>
            </div>
          )),
        ]}
      </Slider>
    </Section>
  )
}

/** The disclaimer (projects.css `.pjd`): the project's own, or Site Settings'. */
export function ProjectDisclaimer({ text, words }: { text: string; words: ProjectWords }) {
  if (!text) return null
  return (
    <Section grid spacingTop="none" spacingBottom="none" className="pjd">
      <Label className="full">{words.disclaimer}</Label>
      <p className="b15 full">{text}</p>
    </Section>
  )
}

/** The next project (projects.css `.pjn`): its kicker, name, tagline and View project; its photo. */
export function NextProject({
  project,
  words,
  locale,
  photo,
}: Base & { photo: MediaImage | null }) {
  if (!project.slug) return null
  return (
    <Section theme="burgundy" grid className="pjn">
      <div className="pjn-c">
        <p className="cap pjn-k">{words.nextProject}</p>
        <h2 className="t88">{project.name}</h2>
        <p className="b24">{project.tagline}</p>
        <Button href={localizePath(`/projects/${project.slug}`, locale)}>
          {words.viewProject}
        </Button>
      </div>
      {photo ? (
        <Media image={photo} className="pjn-ph" sizes="(max-width: 760px) 100vw, 34vw" />
      ) : null}
    </Section>
  )
}
