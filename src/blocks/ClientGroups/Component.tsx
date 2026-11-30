import { pad2 } from '@/design/primitives/NumberedList'
import { revealDelay } from '@/design/primitives/RowList'
import { Section } from '@/design/primitives/Section'
import { getCollection } from '@/lib/cms'
import { cssVars } from '@/lib/css-vars'
import { CountedSquares } from '@/motion/CountedSquares'
import type { Client, ClientGroupsBlock as ClientGroupsData, Project } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { type BlockContext, sectionProps } from '../section-props'

type Ref<T> = number | T

const idOf = <T extends { id: number }>(ref: Ref<T>) => (typeof ref === 'object' ? ref.id : ref)

/**
 * A project as the reference lists it: its name and city, or, without a city, its name split at
 * its last comma ("Taj, Pilibhit House" → "Taj" over "Pilibhit House").
 */
export function projectLine(project: Pick<Project, 'name' | 'city'>) {
  if (project.city) return { name: project.name, city: project.city }
  const match = /^(.*), ([^,]+)$/.exec(project.name)
  return match ? { name: match[1]!, city: match[2]! } : { name: project.name, city: null }
}

/**
 * Each referenced record as its collection holds it now (cached under the collection's tag, so a
 * renamed project shows at once), in the group's order. Fixtures that aren't stored records
 * (id 0: the kitchen sink) show as given; unpublished ones are left out.
 */
function resolve<T extends { id: number }>(refs: Ref<T>[], stored: Map<number, T>): T[] {
  return refs.flatMap((ref) => {
    const found = stored.get(idOf(ref))
    if (found) return [found]
    return typeof ref === 'object' && ref.id === 0 ? [ref] : []
  })
}

/** A group's heading: its sector, a square per entry and the count. */
function GroupHead({ title, count }: { title: string; count: number }) {
  return (
    <div className="clh">
      <h3 className="cap">{title}</h3>
      <p className="ct" aria-hidden="true">
        <CountedSquares count={count} columns={count} />
        <span className="cap">{pad2(count)}</span>
      </p>
    </div>
  )
}

/**
 * The reference's `.cl`: project groups (`.pj`), then client names by sector (`.bn`). The groups
 * are the block's; the names and cities come from Projects and Clients (M11).
 */
export async function ClientGroupsBlock({
  header,
  projectGroups,
  nameGroups,
  section,
  locale,
  isFirst,
}: ClientGroupsData & BlockContext) {
  const projectIds = (projectGroups ?? []).flatMap((group) => (group.projects ?? []).map(idOf))
  const clientIds = (nameGroups ?? []).flatMap((group) => (group.clients ?? []).map(idOf))
  const [text, projects, clients] = await Promise.all([
    blockText(locale),
    projectIds.some(Boolean)
      ? getCollection('projects', locale, {
          where: { id: { in: projectIds } },
          sort: 'createdAt',
          depth: 0,
        })
      : Promise.resolve([] as Project[]),
    clientIds.some(Boolean)
      ? getCollection('clients', locale, { where: { id: { in: clientIds } }, depth: 0 })
      : Promise.resolve([] as Client[]),
  ])
  const storedProjects = new Map(projects.map((project) => [project.id, project]))
  const storedClients = new Map(clients.map((client) => [client.id, client]))
  // Rows reveal in turn: the project groups, then the name groups.
  const rowDelay = (i: number) => cssVars({ '--rd': revealDelay(i) })
  const offset = projectGroups?.length ?? 0

  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      <div className="cl">
        {(projectGroups ?? []).map((group, g) => {
          const listed = resolve(group.projects ?? [], storedProjects)
          return (
            <div key={group.id ?? g} className="clr rv rl" style={rowDelay(g)}>
              <GroupHead title={text(group.title)} count={listed.length} />
              <ul className="pj">
                {listed.map((project, i) => {
                  const line = projectLine(project)
                  return (
                    <li
                      key={`${project.id}-${i}`}
                      className="pc rv"
                      style={cssVars({ '--rd': revealDelay(i) })}
                    >
                      <span className="cap n">{pad2(i + 1)}</span>
                      <span className="b20 nm">{text(line.name)}</span>
                      {line.city ? <span className="cap c">{text(line.city)}</span> : null}
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
        {(nameGroups ?? []).map((group, g) => {
          const listed = resolve(group.clients ?? [], storedClients)
          return (
            <div key={group.id ?? g} className="clr nm rv rl" style={rowDelay(offset + g)}>
              <GroupHead title={text(group.title)} count={listed.length} />
              <ul className="bn">
                {listed.map((client, i) => (
                  <li key={`${client.id}-${i}`} className="b20">
                    {text(client.name)}
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
    </Section>
  )
}
