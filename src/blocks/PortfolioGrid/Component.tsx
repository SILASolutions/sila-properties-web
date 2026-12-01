import { Media } from '@/design/primitives/Media'
import { pad2 } from '@/design/primitives/NumberedList'
import { Section } from '@/design/primitives/Section'
import { SmartLink } from '@/design/primitives/SmartLink'
import { getCollection, getGlobal } from '@/lib/cms'
import { fill, localizePath } from '@/lib/links'
import { PROJECT_CATEGORIES } from '@/payload/collections/project-options'
import type { PortfolioGridBlock as PortfolioGridData, Project } from '@/payload-types'

import { mediaImage } from '../content'
import { kickerOf, type ProjectWords } from '../project-words'
import { type BlockContext, sectionProps } from '../section-props'
import { PortfolioTabs } from './Component.client'

const categoryLabel = (value: Project['category'], words: ProjectWords) =>
  ({
    'city-residences': words.cityResidences,
    'second-homes': words.secondHomes,
    workplaces: words.workplaces,
  })[value]

/** The Portfolio's tabs and cards (projects.css `.pfg`), from Projects in their order. */
export async function PortfolioGridBlock({
  tabs,
  section,
  locale,
}: PortfolioGridData & BlockContext) {
  const [projects, strings] = await Promise.all([
    getCollection('projects', locale, { sort: 'order', depth: 1 }),
    getGlobal('ui-strings', locale),
  ])
  const words = strings.project
  const tabList = [
    { value: 'all', label: fill(words.tab, { label: words.all, count: pad2(projects.length) }) },
    ...PROJECT_CATEGORIES.flatMap(({ value }) => {
      const count = projects.filter((p) => p.category === value).length
      return count
        ? [
            {
              value,
              label: fill(words.tab, {
                label: categoryLabel(value, words),
                count: pad2(count),
              }),
            },
          ]
        : []
    }),
  ]

  return (
    <Section {...sectionProps(section)} grid className="pfg">
      {tabs ? <PortfolioTabs tabs={tabList} label={words.filters} /> : null}
      <ul className="pfg-g full" data-filter="all">
        {projects.map((project) => {
          const photo = mediaImage(project.cardImage) ?? mediaImage(project.heroImage)
          return (
            <li key={project.id} data-category={project.category}>
              <SmartLink href={localizePath(`/projects/${project.slug}`, locale)} className="pfg-c">
                {photo ? (
                  <Media image={photo} className="pfg-ph" sizes="(max-width: 760px) 90vw, 28vw" />
                ) : (
                  <div className="pfg-ph pfg-tbc">
                    <span className="cap">{words.renderToFollow}</span>
                  </div>
                )}
                <p className="cap pfg-k">{kickerOf(project, words)}</p>
                <h2 className="t40">{project.name}</h2>
                <p className="b15">{project.tagline}</p>
              </SmartLink>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
