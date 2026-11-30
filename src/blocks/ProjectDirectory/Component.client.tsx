'use client'

import {
  type ReactNode,
  type RefObject,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from 'react'

import { cssVars } from '@/lib/css-vars'
import { cx } from '@/lib/cx'

import { SelectControl } from '../EnquiryBand/Component.client'
import {
  FILTER_KEYS,
  type FilterKey,
  type Filters,
  matches,
  NO_FILTERS,
  readFilters,
  withFilters,
} from './filters'
import type { ProjectMapLayout } from './project-map'

/** Fired when the directory rewrites the address: replaceState itself tells no one. */
const CHANGED = 'sila:filters'
const subscribe = (notify: () => void) => {
  window.addEventListener('popstate', notify)
  window.addEventListener(CHANGED, notify)
  return () => {
    window.removeEventListener('popstate', notify)
    window.removeEventListener(CHANGED, notify)
  }
}
const readSearch = () => window.location.search
// The server renders every project; the address's filters apply once hydrated.
const readNoSearch = () => ''

export type DirectoryProject = {
  id: number
  /** Its sector's, city's and divisions' keys in the address. */
  sector: string
  city: string
  divisions: string[]
  /** The card, rendered on the server. */
  node: ReactNode
}

type Filter = { label: string; all: string; options: { label: string; value: string }[] }

export type MapCityView = {
  key: string
  name: string
  /** What screen readers hear: the city and its projects. */
  label: string
}

export type DirectoryMap = {
  cities: MapCityView[]
  desktop: ProjectMapLayout
  mobile: ProjectMapLayout
}

export type DirectoryStrings = {
  filters: string
  clear: string
  /** "{count} of {total} projects". */
  count: string
  noMatch: string
  map: string
}

/** The map's squares: lit around each city, the chosen city's first square orange. */
function Squares({
  layout,
  cities,
  chosen,
  className,
}: {
  layout: ProjectMapLayout
  cities: MapCityView[]
  chosen: string
  className: string
}) {
  const lit = new Map(layout.lit.map((square) => [square.index, square]))
  const chosenIndex = cities.findIndex((city) => city.key === chosen)
  const accent = chosenIndex >= 0 ? layout.accent[chosenIndex] : null
  return (
    <div
      className={cx('pgr', className)}
      style={cssVars({ '--gc': layout.cols })}
      aria-hidden="true"
    >
      {Array.from({ length: layout.cols * layout.rows }, (_, i) => {
        const square = lit.get(i)
        if (!square) return <b key={i} />
        return (
          <b
            key={i}
            className={cx('l', square.city === chosenIndex && 'on', i === accent && 'o')}
            style={cssVars({ '--d': `${square.delayMs}ms` })}
          />
        )
      })}
    </div>
  )
}

/**
 * Moves city labels apart where they would overlap, so each can be clicked whole: Mumbai and Pune
 * sit a map row apart, closer than a label is tall, and Pune's label covered the foot of
 * Mumbai's. The others keep their place. Runs again whenever the map changes size.
 */
function useLabelsApart(ref: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const map = ref.current
    if (!map) return
    const spread = () => {
      const labels = [...map.querySelectorAll<HTMLElement>('.pmc')]
      labels.forEach((label) => label.style.removeProperty('--dy'))
      const boxes = labels
        .map((el) => ({ el, rect: el.getBoundingClientRect(), dy: 0 }))
        .filter(({ rect }) => rect.height > 0)
        .sort((a, b) => a.rect.top - b.rect.top)
      boxes.forEach((below, i) => {
        for (const above of boxes.slice(0, i)) {
          const across = above.rect.left < below.rect.right && below.rect.left < above.rect.right
          // Apart by at least 2px, so the boxes never meet.
          const overlap = above.rect.bottom + above.dy - (below.rect.top + below.dy) + 2
          if (!across || overlap <= 0) continue
          above.dy -= overlap / 2
          below.dy += overlap / 2
        }
      })
      for (const { el, dy } of boxes) if (dy) el.style.setProperty('--dy', `${dy.toFixed(1)}px`)
    }
    spread()
    const resize = new ResizeObserver(spread)
    resize.observe(map)
    return () => resize.disconnect()
  }, [ref])
}

/**
 * The square-grid map of India (BLUEPRINT §8.4): a button per city, at its place on the map.
 * Choosing one filters the list, and the map follows the city filter. Its own squares are
 * drawn twice, for the desktop and phone grids.
 */
function ProjectMap({
  map,
  chosen,
  label,
  onChoose,
}: {
  map: DirectoryMap
  chosen: string
  label: string
  onChoose: (city: string) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  useLabelsApart(ref)
  return (
    <div
      ref={ref}
      className={cx('pmap', chosen && 'pick')}
      role="group"
      aria-label={label}
      data-snap-ignore=""
    >
      <Squares layout={map.desktop} cities={map.cities} chosen={chosen} className="desk" />
      <Squares layout={map.mobile} cities={map.cities} chosen={chosen} className="mob" />
      {map.cities.map((city, ci) => {
        const place = map.desktop.places[ci]!
        return (
          <button
            key={city.key}
            type="button"
            // Past the city's squares: to the east, or to the west near the map's east edge.
            className={cx('pmc', place.x > 70 && 'w', city.key === chosen && 'on')}
            style={cssVars({
              '--x': place.x.toFixed(2),
              '--y': place.y.toFixed(2),
              '--reach': place.reach.toFixed(2),
            })}
            aria-pressed={city.key === chosen}
            aria-label={city.label}
            onClick={() => onChoose(city.key === chosen ? '' : city.key)}
          >
            {city.name}
          </button>
        )
      })}
    </div>
  )
}

/**
 * The project directory's island (M11): the filters and the map, which keep each other and the
 * address in step, the count and the cards. Every card is in the page, for search engines and
 * visitors without scripts; the filters only hide what doesn't match.
 */
export function ProjectBrowser({
  id,
  projects,
  filters,
  map,
  strings,
}: {
  id: string
  projects: DirectoryProject[]
  /** The filters the block shows. */
  filters: Partial<Record<FilterKey, Filter>>
  map: DirectoryMap | null
  strings: DirectoryStrings
}) {
  const known = useMemo(
    () => ({
      sector: new Set(filters.sector?.options.map((option) => option.value)),
      city: new Set([
        ...(filters.city?.options.map((option) => option.value) ?? []),
        ...(map?.cities.map((city) => city.key) ?? []),
      ]),
      division: new Set(filters.division?.options.map((option) => option.value)),
    }),
    [filters, map],
  )
  const search = useSyncExternalStore(subscribe, readSearch, readNoSearch)
  const chosen = useMemo(() => readFilters(search, known), [search, known])
  const choose = useCallback(
    (next: Partial<Filters>) => {
      const now = readFilters(window.location.search, known)
      window.history.replaceState(null, '', withFilters(window.location.href, { ...now, ...next }))
      window.dispatchEvent(new Event(CHANGED))
    },
    [known],
  )

  const shown = projects.filter((project) => matches(project, chosen))
  const filtered = FILTER_KEYS.some((key) => chosen[key])
  const count = strings.count
    .replaceAll('{count}', String(shown.length))
    .replaceAll('{total}', String(projects.length))

  return (
    <div className="pdir full">
      <div className="pfl" role="group" aria-label={strings.filters} data-snap-ignore="">
        {FILTER_KEYS.map((key) => {
          const filter = filters[key]
          if (!filter) return null
          return (
            <SelectControl
              key={key}
              id={`${id}-${key}`}
              name={key}
              label={filter.label}
              placeholder={filter.all}
              options={[{ label: filter.all, value: '' }, ...filter.options]}
              value={chosen[key]}
              onChange={(value) => choose({ [key]: value })}
            />
          )
        })}
        <button
          type="button"
          className="cap pclr"
          hidden={!filtered}
          onClick={() => choose(NO_FILTERS)}
        >
          {strings.clear}
        </button>
      </div>
      {map ? (
        <ProjectMap
          map={map}
          chosen={chosen.city}
          label={strings.map}
          onChoose={(city) => choose({ city })}
        />
      ) : null}
      <div className="plist">
        <p className="b14 m pcount" role="status">
          {shown.length ? count : strings.noMatch}
        </p>
        <ul className="pgrid">
          {projects.map((project) => (
            <li key={project.id} className="pgi" hidden={!shown.includes(project)}>
              {project.node}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
