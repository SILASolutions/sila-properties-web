import type { Metadata } from 'next'

import { defaultLocale, type Locale, locales } from '@/i18n/config'
import { localizePath } from '@/lib/links'
import type { Media } from '@/payload-types'

/** A document's SEO fields (src/payload/fields/seo.ts). */
export type DocMeta =
  | {
      title?: string | null
      description?: string | null
      image?: number | Media | null
      noindex?: boolean | null
    }
  | null
  | undefined

const media = (value: number | Media | null | undefined) =>
  value && typeof value === 'object' && value.url ? value : null

/**
 * A page's metadata (M12, BLUEPRINT §10), the same for every kind of page: its title with the
 * site's name (from Site Settings, never from code), its description, its canonical address and
 * each language's, and its Open Graph and X cards. The share image is the document's own, else
 * its generated brand image, else the site's default. A document marked "keep out of search
 * engines" asks them to leave it (and still lets them follow its links).
 */
export function docMetadata({
  meta,
  title,
  description,
  siteName,
  paths,
  locale,
  type = 'website',
  siteImage,
  generatedImage,
  siteDescription,
}: {
  meta: DocMeta
  /** Its own title and description, for when its SEO fields are empty. */
  title?: string | null
  description?: string | null
  /** Site Settings' default description, for when it has none of its own. */
  siteDescription?: string | null
  siteName: string
  /** Its path in each language, or one path the same in every language. */
  paths: Record<Locale, string> | string
  locale: Locale
  type?: 'website' | 'article'
  /** Site Settings' default share image. */
  siteImage?: number | Media | null
  /** The generated image's address (/api/og?…), when there is one. */
  generatedImage?: string
}): Metadata {
  const pathIn = (code: Locale) =>
    localizePath(typeof paths === 'string' ? paths : paths[code], code)
  const name = meta?.title || title
  const fullTitle = name ? `${name} | ${siteName}` : siteName
  const text = meta?.description || description || siteDescription || undefined
  const own = media(meta?.image)
  const fallback = media(siteImage)
  const picture = (image: Media) => ({
    url: image.url!,
    width: image.width ?? undefined,
    height: image.height ?? undefined,
    alt: image.alt,
  })
  const images = own
    ? [picture(own)]
    : generatedImage
      ? [{ url: generatedImage, width: 1200, height: 630 }]
      : fallback
        ? [picture(fallback)]
        : []
  return {
    title: fullTitle,
    description: text,
    alternates: {
      canonical: pathIn(locale),
      languages: {
        ...Object.fromEntries(locales.map((code) => [code, pathIn(code)])),
        'x-default': pathIn(defaultLocale),
      },
    },
    openGraph: {
      type,
      title: fullTitle,
      description: text,
      url: pathIn(locale),
      siteName,
      locale: 'en_IN',
      images,
    },
    twitter: {
      card: images.length ? 'summary_large_image' : 'summary',
      title: fullTitle,
      description: text,
      images: images.map((image) => image.url),
    },
    robots: meta?.noindex ? { index: false, follow: true } : undefined,
  }
}
