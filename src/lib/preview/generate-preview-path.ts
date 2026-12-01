import type { PayloadRequest } from 'payload'

import { defaultLocale, isLocale } from '@/i18n/config'
import { DOCUMENT_PATHS, localizePath, pagePath } from '@/lib/links'
import type { Page } from '@/payload-types'

type Props = {
  collection: 'pages' | 'insights'
  /** The document being edited: its slug and, for nested pages, its breadcrumbs. */
  doc: Partial<Pick<Page, 'slug' | 'breadcrumbs'>> | null | undefined
  req: PayloadRequest
}

/**
 * The draft-mode URL the admin opens for preview and live preview (see app/api/preview): the
 * document's full path on the site, nested pages included, in the locale being edited.
 */
export const generatePreviewPath = ({ collection, doc, req }: Props): string | null => {
  if (!doc?.slug) return null
  const path =
    collection === 'pages'
      ? pagePath({ slug: doc.slug, breadcrumbs: doc.breadcrumbs })
      : DOCUMENT_PATHS[collection]?.(doc.slug)
  if (!path) return null
  const locale = req.locale && isLocale(req.locale) ? req.locale : defaultLocale

  const params = new URLSearchParams({
    path: localizePath(path, locale),
    previewSecret: process.env.PREVIEW_SECRET || '',
  })

  return `/api/preview?${params.toString()}`
}
