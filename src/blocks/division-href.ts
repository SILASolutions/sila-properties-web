import type { Locale } from '@/i18n/config'
import { hrefFor } from '@/lib/links'
import type { Division } from '@/payload-types'

/** A division's page: the page it's linked to, or /services/<slug>. */
export const divisionHref = (division: Division, locale: Locale) =>
  hrefFor({ type: 'document', document: { relationTo: 'divisions', value: division } }, locale) ??
  '#'
