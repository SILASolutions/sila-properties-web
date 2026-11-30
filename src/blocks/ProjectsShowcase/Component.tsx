import { Button } from '@/design/primitives/Button'
import { Media } from '@/design/primitives/Media'
import { pad2 } from '@/design/primitives/NumberedList'
import { Section } from '@/design/primitives/Section'
import { getCollection, getGlobal } from '@/lib/cms'
import { fill, localizePath } from '@/lib/links'
import type { Project, ProjectsShowcaseBlock as ShowcaseData } from '@/payload-types'

import { blockText } from '../block-text'
import { doc, mediaImage } from '../content'
import { kickerOf } from '../project-words'
import { type BlockContext, sectionProps } from '../section-props'

/**
 * Projects as full-screen panels (layout.css `.psc`): each is sticky, so the next slides over it.
 * The panels hold no rising entrance; the first is the page's heading when it opens the page.
 */
export async function ProjectsShowcaseBlock({
  panels,
  section,
  locale,
  isFirst,
}: ShowcaseData & BlockContext) {
  const ids = (panels ?? []).flatMap((panel) => {
    const id = typeof panel.project === 'object' ? panel.project?.id : panel.project
    return id ? [id] : []
  })
  // The projects themselves, with their photos (the page's own depth stops at their ids).
  const [text, strings, projects] = await Promise.all([
    blockText(locale),
    getGlobal('ui-strings', locale),
    ids.length
      ? getCollection('projects', locale, { where: { id: { in: ids } }, depth: 1 })
      : Promise.resolve([]),
  ])
  const words = strings.project
  const byId = new Map(projects.map((p) => [p.id, p]))
  const items = (panels ?? []).flatMap((panel) => {
    const linked = doc<Project>(panel.project)
    const id = typeof panel.project === 'object' ? panel.project?.id : panel.project
    const project = (id ? byId.get(id) : undefined) ?? linked
    return project?.slug ? [{ panel, project }] : []
  })
  if (!items.length) return null
  const total = items.length

  return (
    <Section {...sectionProps(section)} reveal={false} className="psc">
      {items.map(({ panel, project }, i) => {
        const photo = mediaImage(panel.image) ?? mediaImage(project.heroImage)
        const Heading = isFirst && i === 0 ? 'h1' : 'h2'
        return (
          <article key={panel.id ?? project.id} className="psc-p dark">
            {photo ? <Media image={photo} className="psc-ph" sizes="100vw" /> : null}
            <div className="psc-c">
              <p className="b15 psc-n">
                {fill(words.counter, { current: pad2(i + 1), total: pad2(total) })}
              </p>
              <p className="cap psc-k">{kickerOf(project, words)}</p>
              <Heading className="t88">{project.name}</Heading>
              <p className="b24">{project.tagline}</p>
            </div>
            <div className="psc-r">
              {panel.status ? <p className="b15">{text(panel.status)}</p> : null}
              <Button href={localizePath(`/projects/${project.slug}`, locale)}>
                {words.viewProject}
              </Button>
            </div>
          </article>
        )
      })}
    </Section>
  )
}
