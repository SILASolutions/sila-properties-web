import type { Metadata } from 'next'
import { unstable_cache } from 'next/cache'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { defaultLocale, isLocale, type Locale } from '@/i18n/config'
import { getGlobal, payloadClient } from '@/lib/cms'
import { getPagePaths, pageIdByPath, pagePaths } from '@/lib/page-paths'
import { LivePreviewListener } from '@/lib/preview/LivePreviewListener'
import { PayloadRedirects } from '@/lib/redirects/PayloadRedirects'
import { legacyHashScript } from '@/lib/seo/legacy-hash'
import { docMetadata } from '@/lib/seo/metadata'
import { legacyRoutes, pageStructuredData } from '@/lib/seo/page-ld'
import { ldJson } from '@/lib/seo/structured-data'
import { tags } from '@/payload/hooks/revalidate'
import { SidewaysBlocks } from '@/scroll/SidewaysBlocks'
import { withEditIds } from '@/visual-editor/sections'
import { StaffBar } from '@/visual-editor/StaffBar'
import { VisualBridge } from '@/visual-editor/VisualBridge'

type Args = {
  params: Promise<{ locale: string; slug?: string[] }>
}

/** The URL path a request asks for, e.g. "/services/facilities" ("/" for the home page). */
const pathFrom = (segments: string[] | undefined) =>
  segments?.length ? `/${segments.map(decodeURIComponent).join('/')}` : '/'

/**
 * A page by its path in a language: each language has its own paths, English the only one
 * today (ADR-0017; src/lib/page-paths.ts). Published pages are cached under
 * the pages tag; drafts (live preview) are always read fresh.
 */
const pageByPath = cache(async (path: string, locale: Locale, draft: boolean) => {
  const load = async () => {
    const id = await pageIdByPath(path, locale, draft)
    if (id === null) return null
    return (await payloadClient())
      .findByID({
        collection: 'pages',
        id,
        locale,
        fallbackLocale: defaultLocale,
        draft,
        overrideAccess: draft,
      })
      .catch(() => null)
  }
  if (draft) return load()
  return unstable_cache(load, ['page', locale, path], { tags: [tags.collection('pages')] })()
})

/** Every published page's path in this language, for the static build. */
export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const locale = isLocale(params.locale) ? params.locale : defaultLocale
  return (await getPagePaths()).flatMap(({ paths }) => {
    const path = paths[locale]
    return path === '/' ? [] : [{ slug: path.slice(1).split('/') }]
  })
}

export default async function Page({ params }: Args) {
  const { locale, slug: segments } = await params
  if (!isLocale(locale)) notFound()
  const path = pathFrom(segments)
  const { isEnabled: draft } = await draftMode()
  const page = await pageByPath(path, locale, draft)

  if (!page) {
    // Until the CMS has a home page (pnpm seed), the home route renders an empty page.
    if (path === '/') return <main id="main" />
    return <PayloadRedirects url={path} />
  }

  // In draft mode each section carries its place in the layout, for the visual editor (ADR-0024).
  const layout = draft ? withEditIds(page.layout) : page.layout
  const [structured, routes] = await Promise.all([
    pageStructuredData(page, locale),
    path === '/' ? legacyRoutes(locale) : Promise.resolve(null),
  ])

  return (
    // The footer is a sibling of <main>; chrome.css hides it on desktop when the page asks.
    <main id="main" data-footer={page.hideFooterOnDesktop ? 'hide-desktop' : undefined}>
      {routes ? (
        // The reference's hash routes (/#about) go to their pages before anything is drawn.
        <script dangerouslySetInnerHTML={{ __html: legacyHashScript(routes) }} />
      ) : null}
      {structured.length ? (
        <script
          type="application/ld+json"
          // Escaped by ldJson, so no text from the CMS can close the script.
          dangerouslySetInnerHTML={{ __html: ldJson(structured) }}
        />
      ) : null}
      <PayloadRedirects disableNotFound url={path} />
      {draft && <LivePreviewListener />}
      {draft && <VisualBridge />}
      {page.sideways ? (
        // On laptops and desktops the sections run left to right, a screen each (ADR-0021).
        <SidewaysBlocks blocks={layout} locale={locale} label={page.title} />
      ) : (
        <RenderBlocks blocks={layout} locale={locale} />
      )}
      <StaffBar edit={{ collection: 'pages', id: page.id }} />
    </main>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale, slug: segments } = await params
  if (!isLocale(locale)) return {}
  const { isEnabled: draft } = await draftMode()
  const [page, settings] = await Promise.all([
    pageByPath(pathFrom(segments), locale, draft),
    getGlobal('site-settings', locale),
  ])
  if (!page) return { title: settings.siteName }
  // The page in each language (hreflang), English as the default for other languages.
  return docMetadata({
    meta: page.meta,
    title: page.title,
    description: settings.seo?.description,
    siteName: settings.siteName,
    paths: (await pagePaths(page.id, draft)) ?? pathFrom(segments),
    locale,
    siteImage: settings.seo?.ogImage,
    generatedImage: `/api/og?kind=pages&id=${page.id}&v=${Date.parse(page.updatedAt)}`,
  })
}
