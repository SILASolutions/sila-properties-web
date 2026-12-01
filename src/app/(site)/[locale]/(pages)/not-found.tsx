import { type Locale, locales } from '@/i18n/config'
import { getGlobal } from '@/lib/cms'

import { type NotFoundStrings, NotFoundView } from './NotFoundView'

/**
 * The 404 page, words from UI Strings. Next.js renders this boundary with every page in the
 * group, and not-found pages get no params, so reading the request here would make every page
 * dynamic. Instead the words for each locale load from the cache and the view picks the
 * visitor's locale from the URL. Built from existing primitives (no reference design; ADR-0001
 * asks for the owner's approval on screenshots).
 */
export default async function NotFound() {
  const entries = await Promise.all(
    locales.map(
      async (locale) => [locale, (await getGlobal('ui-strings', locale)).notFound] as const,
    ),
  )
  return <NotFoundView strings={Object.fromEntries(entries) as Record<Locale, NotFoundStrings>} />
}
