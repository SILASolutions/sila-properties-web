import { Media } from '@/design/primitives/Media'
import { Section } from '@/design/primitives/Section'
import { defaultLocale, type Locale } from '@/i18n/config'
import { getCollection, getGlobal } from '@/lib/cms'
import { localizePath } from '@/lib/links'
import type { Division, Project, ProjectDirectoryBlock as Data, Sector } from '@/payload-types'

import { blockText } from '../block-text'
import { BlockHeader, headerClass } from '../BlockHeader'
import { doc, mediaImage } from '../content'
import { type BlockContext, sectionProps } from '../section-props'
import { type DirectoryMap, type DirectoryProject, ProjectBrowser } from './Component.client'
import { keyOf } from './filters'
import { type MapCity, projectMap } from './project-map'

/** A project's page. */
export const projectPath = (slug: string | null | undefined, locale: Locale) =>
  localizePath(`/projects/${slug}`, locale)

/** A project as a card: its photo, city and sector, and its name, which links to its page. */
export function ProjectCard({ project, locale }: { project: Project; locale: Locale }) {
  const sector = doc<Sector>(project.sector)
  const meta = [project.city, sector?.name].filter(Boolean).join(' · ')
  return (
    <article className="pcd">
      <Media
        image={mediaImage(project.photo)}
        className="pcm"
        sizes="(min-width: 761px) 25vw, 100vw"
      />
      {meta ? <p className="cap pct">{meta}</p> : null}
      <h3 className="b20 pcn">
        <a href={projectPath(project.slug, locale)}>{project.name}</a>
      </h3>
    </article>
  )
}

/**
 * Projects with filters and the square-grid map of India (M11, BLUEPRINT §8.4): sector, city
 * and division, kept in the address; the map's cities filter the list, and the list's city
 * filter lights the map. Featured projects first, then by name. With no projects at all, the
 * block's own line, or nothing.
 */
export async function ProjectDirectoryBlock({
  id,
  header,
  filters,
  showMap,
  emptyText,
  section,
  locale,
  isFirst,
}: Data & BlockContext) {
  const [text, strings, found, english, sectors, divisions] = await Promise.all([
    blockText(locale),
    getGlobal('ui-strings', locale),
    getCollection('projects', locale, { sort: 'name', depth: 1 }),
    // A city's key comes from its English name, so an address means the same in both languages.
    locale === defaultLocale
      ? Promise.resolve(null)
      : getCollection('projects', defaultLocale, { sort: 'name', depth: 0 }),
    getCollection('sectors', locale, { depth: 0 }),
    getCollection('divisions', locale, { depth: 0 }),
  ])
  if (!found.length && !emptyText) return null
  const words = strings.projects
  const projects = [...found].sort(
    (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)),
  )
  const englishCity = new Map((english ?? found).map((project) => [project.id, project.city ?? '']))
  const cityKey = (project: Project) => keyOf(englishCity.get(project.id) || project.city || '')
  const sectorOf = (project: Project) => doc<Sector>(project.sector)?.slug ?? ''
  const divisionsOf = (project: Project) =>
    (project.divisions ?? []).flatMap((division) => doc<Division>(division)?.slug ?? [])

  // Cities, each named in this language once.
  const cities = new Map<string, { name: string; projects: Project[] }>()
  for (const project of projects) {
    const key = cityKey(project)
    if (!key || !project.city) continue
    const city = cities.get(key) ?? { name: project.city, projects: [] }
    city.projects.push(project)
    cities.set(key, city)
  }

  // The map's cities: those with a place, at their projects' mean place, the busiest first.
  const placed: MapCity[] = [...cities.entries()]
    .map(([key, city]) => {
      const points = city.projects.flatMap(({ geo }) =>
        typeof geo?.lat === 'number' && typeof geo.lng === 'number'
          ? [geo as { lat: number; lng: number }]
          : [],
      )
      if (!points.length) return null
      const mean = (pick: (point: { lat: number; lng: number }) => number) =>
        points.reduce((sum, point) => sum + pick(point), 0) / points.length
      return {
        key,
        name: city.name,
        lat: mean((p) => p.lat),
        lng: mean((p) => p.lng),
        count: city.projects.length,
      }
    })
    .filter((city): city is MapCity => Boolean(city))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, locale))

  const map: DirectoryMap | null =
    showMap !== false && placed.length
      ? {
          cities: placed.map((city) => ({
            key: city.key,
            name: city.name,
            label: words.mapCity
              .replaceAll('{city}', city.name)
              .replaceAll('{count}', String(city.count)),
          })),
          desktop: projectMap(placed, false),
          mobile: projectMap(placed, true),
        }
      : null

  const offered = {
    sector:
      filters?.sector !== false
        ? {
            label: words.sector,
            all: words.allSectors,
            // Only what some project has, here and below.
            options: sectors.flatMap((sector) =>
              sector.slug && projects.some((p) => sectorOf(p) === sector.slug)
                ? [{ label: sector.name, value: sector.slug }]
                : [],
            ),
          }
        : undefined,
    city:
      filters?.city !== false
        ? {
            label: words.city,
            all: words.allCities,
            options: [...cities.entries()]
              .map(([value, city]) => ({ label: city.name, value }))
              .sort((a, b) => a.label.localeCompare(b.label, locale)),
          }
        : undefined,
    division:
      filters?.division !== false
        ? {
            label: words.division,
            all: words.allDivisions,
            options: divisions.flatMap((division) =>
              division.slug && projects.some((p) => divisionsOf(p).includes(division.slug!))
                ? [{ label: division.name, value: division.slug }]
                : [],
            ),
          }
        : undefined,
  }

  const cards: DirectoryProject[] = projects.map((project) => ({
    id: project.id,
    sector: sectorOf(project),
    city: cityKey(project),
    divisions: divisionsOf(project),
    node: <ProjectCard project={project} locale={locale} />,
  }))

  return (
    <Section {...sectionProps(section)} grid className={headerClass(header)}>
      <BlockHeader header={header} text={text} locale={locale} isFirst={isFirst} />
      {projects.length ? (
        <ProjectBrowser
          id={`projects-${id ?? 'directory'}`}
          projects={cards}
          filters={offered}
          map={map}
          strings={{
            filters: words.filters,
            clear: words.clear,
            count: words.count,
            noMatch: words.noMatch,
            map: words.map,
          }}
        />
      ) : (
        <p className="b14 m full nm">{text(emptyText)}</p>
      )}
    </Section>
  )
}
