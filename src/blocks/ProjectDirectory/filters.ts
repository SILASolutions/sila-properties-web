/**
 * The project directory's filters and the address that holds them (M11): /projects?sector=…&
 * city=…&division=…, so a filtered view can be shared and comes back on reload.
 */
export const FILTER_KEYS = ['sector', 'city', 'division'] as const

export type FilterKey = (typeof FILTER_KEYS)[number]
export type Filters = Record<FilterKey, string>

export const NO_FILTERS: Filters = { sector: '', city: '', division: '' }

/** The filters an address asks for; values the directory doesn't know are ignored. */
export function readFilters(
  search: string,
  known: Record<FilterKey, ReadonlySet<string>>,
): Filters {
  const params = new URLSearchParams(search)
  const value = (key: FilterKey) => {
    const given = params.get(key) ?? ''
    return known[key].has(given) ? given : ''
  }
  return { sector: value('sector'), city: value('city'), division: value('division') }
}

/** The address with these filters, keeping its other parameters (such as ?still) and its hash. */
export function withFilters(href: string, filters: Filters): string {
  const url = new URL(href)
  for (const key of FILTER_KEYS) {
    if (filters[key]) url.searchParams.set(key, filters[key])
    else url.searchParams.delete(key)
  }
  return `${url.pathname}${url.search}${url.hash}`
}

/** Whether a project matches every chosen filter. */
export const matches = (
  project: { sector: string; city: string; divisions: readonly string[] },
  filters: Filters,
) =>
  (!filters.sector || project.sector === filters.sector) &&
  (!filters.city || project.city === filters.city) &&
  (!filters.division || project.divisions.includes(filters.division))

/** A key for a place's name in the address: "Navi Mumbai" → "navi-mumbai". */
export const keyOf = (name: string) =>
  name
    .normalize('NFKD')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
