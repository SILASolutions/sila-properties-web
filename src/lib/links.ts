import { defaultLocale, type Locale } from '@/i18n/config'
import type { LinkField, Media, Page } from '@/payload-types'

/** Site paths per locale: English, the only one, at the root (ADR-0017). */
export function localizePath(path: string, locale: Locale): string {
  if (!path.startsWith('/') || path.startsWith('//') || locale === defaultLocale) return path
  return path === '/' ? `/${locale}` : `/${locale}${path}`
}

/** A page's path: its nested-docs URL, or its slug; the home page is the root. */
export function pagePath(page: Pick<Page, 'slug' | 'breadcrumbs'> | number | null | undefined) {
  if (!page || typeof page === 'number') return null
  if (!page.slug || page.slug === 'home') return '/'
  return page.breadcrumbs?.at(-1)?.url || `/${page.slug}`
}

/** Where each kind of document lives on the site. */
export const DOCUMENT_PATHS: Record<string, (slug: string) => string> = {
  insights: (slug) => `/insights/${slug}`,
  jobs: (slug) => `/careers/${slug}`,
  projects: (slug) => `/projects/${slug}`,
  divisions: (slug) => `/services/${slug}`,
}

type MaybeDoc = { slug?: string | null; page?: unknown } | number | null | undefined

/** The href for a CMS link (src/payload/fields/link.ts), or null when it points nowhere yet. */
export function hrefFor(
  link: Partial<LinkField> | null | undefined,
  locale: Locale,
): string | null {
  if (!link) return null
  switch (link.type) {
    case 'internal': {
      const path = pagePath(link.page as Page | number | null)
      return path ? localizePath(path, locale) : null
    }
    case 'document': {
      const ref = link.document as { relationTo: string; value: MaybeDoc } | null | undefined
      if (!ref || typeof ref.value !== 'object' || !ref.value) return null
      // A division with its own page links there.
      const page = ref.value.page as Page | undefined
      if (ref.relationTo === 'divisions' && page && typeof page === 'object') {
        const path = pagePath(page)
        if (path) return localizePath(path, locale)
      }
      const slug = ref.value.slug
      const toPath = DOCUMENT_PATHS[ref.relationTo]
      return slug && toPath ? localizePath(toPath(slug), locale) : null
    }
    case 'external':
      return link.url ? localizePath(link.url, locale) : null
    case 'anchor':
      return link.anchor ? `#${link.anchor}` : null
    case 'email':
      return link.email ? `mailto:${link.email}` : null
    case 'tel':
      return link.tel ? `tel:${link.tel.replace(/[^\d+]/g, '')}` : null
    case 'file':
      return typeof link.file === 'object' && link.file ? ((link.file as Media).url ?? null) : null
    default:
      return null
  }
}

/** Fills {name} placeholders in UI strings and settings (e.g. "{site} home"). */
export function fill(template: string | null | undefined, values: Record<string, string | number>) {
  return (template ?? '').replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  )
}
