import { unstable_cache } from 'next/cache'

import { defaultLocale, type Locale, locales } from '@/i18n/config'
import { tags } from '@/payload/hooks/revalidate'

import { payloadClient } from './cms'

/**
 * Every page's path in every language, for routing, hreflang and the sitemap (BLUEPRINT §9;
 * English is the only language today, ADR-0017). A page's path in a language is its nested-docs URL
 * in that language, which follows the language's slugs, and falls back to the English path
 * where the page has none. The home page is the root in every language. Paths are unprefixed:
 * `localizePath` adds a language's prefix.
 */
export type PagePaths = {
  id: number
  paths: Record<Locale, string>
  updatedAt: string
  /** Kept out of search engines (its SEO settings), so out of the sitemap too. */
  noindex?: boolean
}[]

type PerLocale<T> = Partial<Record<Locale, T | null>> | null | undefined

const lastUrl = (crumbs: unknown): string | undefined =>
  Array.isArray(crumbs)
    ? ((crumbs.at(-1) as { url?: string } | undefined)?.url ?? undefined)
    : undefined

/** One page's paths from its slugs and breadcrumbs in every language (locale "all"). */
export function pathsOf(slug: PerLocale<string>, breadcrumbs: PerLocale<unknown>) {
  const english = slug?.[defaultLocale]
  const paths = {} as Record<Locale, string>
  for (const locale of locales) {
    const own = slug?.[locale] || english
    paths[locale] =
      english === 'home'
        ? '/'
        : (lastUrl(breadcrumbs?.[locale]) ?? lastUrl(breadcrumbs?.[defaultLocale]) ?? `/${own}`)
  }
  return paths
}

async function load(draft: boolean): Promise<PagePaths> {
  const { docs } = await (
    await payloadClient()
  ).find({
    collection: 'pages',
    locale: 'all',
    draft,
    overrideAccess: draft,
    depth: 0,
    limit: 1000,
    pagination: false,
    select: { slug: true, breadcrumbs: true, updatedAt: true, meta: { noindex: true } },
  })
  return docs.map((doc) => ({
    id: doc.id,
    updatedAt: doc.updatedAt,
    noindex: Boolean(doc.meta?.noindex),
    paths: pathsOf(
      doc.slug as unknown as PerLocale<string>,
      doc.breadcrumbs as unknown as PerLocale<unknown>,
    ),
  }))
}

/** Published pages' paths are cached under the pages tag; drafts (live preview) are read fresh. */
export function getPagePaths(draft = false): Promise<PagePaths> {
  if (draft) return load(true)
  // The loader itself is the cache key's code part, so a change to what it reads (a new field)
  // never serves an entry cached by older code.
  return unstable_cache(load, ['page-paths'], { tags: [tags.collection('pages')] })(false)
}

/** The page at an (unprefixed) path in a language, or null. */
export async function pageIdByPath(path: string, locale: Locale, draft = false) {
  return (await getPagePaths(draft)).find((page) => page.paths[locale] === path)?.id ?? null
}

/** A page's (unprefixed) path in every language. */
export async function pagePaths(id: number, draft = false) {
  return (await getPagePaths(draft)).find((page) => page.id === id)?.paths ?? null
}
