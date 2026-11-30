import { defaultLocale, type Locale } from '@/i18n/config'
import { getCollection, getGlobal } from '@/lib/cms'
import { getServerSideURL } from '@/lib/get-url'
import { localizePath } from '@/lib/links'
import { getPagePaths } from '@/lib/page-paths'
import type { Page } from '@/payload-types'

import { hashRoutes } from './legacy-hash'
import {
  breadcrumbLd,
  localBusinessLd,
  organizationLd,
  serviceLd,
  websiteLd,
} from './structured-data'

const idOf = (value: number | { id: number } | null | undefined) =>
  value && typeof value === 'object' ? value.id : (value ?? null)

/**
 * A CMS page's structured data (M12, BLUEPRINT §10): the home page names the organisation and
 * the website with its search; the contact page, the corporate office; a division's page, its
 * service; a page below another, its trail.
 */
export async function pageStructuredData(page: Page, locale: Locale): Promise<unknown[]> {
  const site = getServerSideURL()
  const [settings, footer, divisions, pages] = await Promise.all([
    getGlobal('site-settings', locale),
    getGlobal('footer', locale),
    getCollection('divisions', locale, { depth: 0 }),
    getPagePaths(),
  ])
  const siteName = settings.siteName
  const urlOf = (id: number) => {
    const paths = pages.find((candidate) => candidate.id === id)?.paths
    return paths ? `${site}${localizePath(paths[locale], locale)}` : null
  }
  const url = urlOf(page.id) ?? site
  const data: unknown[] = []

  if (page.slug === 'home') {
    data.push(
      organizationLd({
        siteName,
        siteUrl: site,
        sameAs: (footer.social?.links ?? []).map((link) => link.url),
      }),
      websiteLd({
        siteName,
        siteUrl: site,
        searchUrl: `${site}${localizePath('/search', locale)}`,
        language: 'en-IN',
      }),
    )
  }
  if (page.slug === 'contact') {
    data.push(
      localBusinessLd({
        siteName,
        siteUrl: site,
        url,
        address: settings.contact?.postal ?? {},
        telephone: settings.contact?.phones?.[0]?.number,
        email: settings.contact?.emails?.[0]?.email,
      }),
    )
  }
  // A division's page: the one it links to, or the page under its slug.
  const division = divisions.find((candidate) =>
    candidate.page ? idOf(candidate.page) === page.id : candidate.slug === page.slug,
  )
  if (division) {
    data.push(
      serviceLd({
        name: division.name,
        description: division.cardLine,
        url,
        siteName,
        siteUrl: site,
      }),
    )
  }
  const trail = (page.breadcrumbs ?? []).flatMap((crumb) => {
    const id = idOf(crumb.doc)
    const at = id === null ? null : urlOf(id)
    return at && crumb.label ? [{ name: crumb.label, url: at }] : []
  })
  if (trail.length > 1) {
    data.push(
      breadcrumbLd([{ name: siteName, url: `${site}${localizePath('/', locale)}` }, ...trail]),
    )
  }
  return data
}

/** The home page's map from the reference's hash routes to the pages, in this language. */
export async function legacyRoutes(locale: Locale) {
  const pages = await getPagePaths()
  return hashRoutes(
    pages
      .filter((page) => page.paths[defaultLocale] !== '/')
      .map((page) => ({
        english: page.paths[defaultLocale],
        local: localizePath(page.paths[locale], locale),
      })),
  )
}
