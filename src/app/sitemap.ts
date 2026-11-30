import type { MetadataRoute } from 'next'

import { defaultLocale, locales } from '@/i18n/config'
import { getCollection } from '@/lib/cms'
import { getServerSideURL } from '@/lib/get-url'
import { localizePath } from '@/lib/links'
import { getPagePaths } from '@/lib/page-paths'

/**
 * /sitemap.xml: every published page, insight and project and every open job, in every
 * language, each entry listing its alternates (BLUEPRINT §9). Each is cached under its
 * collection's tag, so publishing (or a job closing) refreshes it. Anything kept out of search
 * engines (its SEO settings' noindex) is left out: a sitemap lists only what may be indexed.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getServerSideURL()
  const url = (path: string) => `${base}${path === '/' ? '' : path}` || base

  /** One entry per language for a path that's the same in every language but for its prefix. */
  const entries = (paths: Record<string, string>, lastModified: string) => {
    const languages = Object.fromEntries(
      locales.map((locale) => [locale, url(localizePath(paths[locale]!, locale))]),
    )
    return locales.map((locale) => ({
      url: url(localizePath(paths[locale]!, locale)),
      lastModified,
      alternates: {
        languages: {
          ...languages,
          'x-default': url(localizePath(paths[defaultLocale]!, defaultLocale)),
        },
      },
    }))
  }

  const [pages, jobs, insights, projects] = await Promise.all([
    getPagePaths(),
    getCollection('jobs', defaultLocale, { sort: '-createdAt', depth: 0 }),
    getCollection('insights', defaultLocale, { sort: '-publishedAt', depth: 0 }),
    getCollection('projects', defaultLocale, { sort: 'name', depth: 0 }),
  ])
  /** A document whose path is its kind's base and its slug, in every language. */
  const documents = (
    docs: { slug?: string | null; updatedAt: string; meta?: { noindex?: boolean | null } | null }[],
    base: string,
  ) =>
    docs.flatMap((doc) =>
      doc.slug && !doc.meta?.noindex
        ? entries(
            Object.fromEntries(locales.map((locale) => [locale, `${base}/${doc.slug}`])),
            doc.updatedAt,
          )
        : [],
    )
  return [
    ...pages.flatMap(({ paths, updatedAt, noindex }) => (noindex ? [] : entries(paths, updatedAt))),
    ...documents(jobs, '/careers'),
    ...documents(insights, '/insights'),
    ...documents(projects, '/projects'),
  ]
}
