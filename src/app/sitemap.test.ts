import { describe, expect, it, vi } from 'vitest'

const SITE = 'https://site.test'

vi.mock('@/lib/get-url', () => ({ getServerSideURL: () => SITE }))
vi.mock('@/lib/page-paths', () => ({
  getPagePaths: async () => [
    { id: 1, paths: { en: '/' }, updatedAt: '2026-11-30T00:00:00.000Z' },
    { id: 2, paths: { en: '/about' }, updatedAt: '2026-11-30T00:00:00.000Z' },
    { id: 3, paths: { en: '/thank-you' }, updatedAt: '2026-11-30T00:00:00.000Z', noindex: true },
  ],
}))
vi.mock('@/lib/cms', () => ({
  getCollection: async (collection: string) =>
    collection === 'projects'
      ? [
          { slug: 'inner-circle', updatedAt: '2026-11-30T00:00:00.000Z', meta: null },
          { slug: 'hidden', updatedAt: '2026-11-30T00:00:00.000Z', meta: { noindex: true } },
        ]
      : [],
}))

const { default: sitemap } = await import('./sitemap')

describe('/sitemap.xml', () => {
  it('lists the pages and projects that may be indexed, and nothing kept out', async () => {
    const urls = (await sitemap()).map((entry) => entry.url)
    expect(urls).toEqual([SITE, `${SITE}/about`, `${SITE}/projects/inner-circle`])
  })
})
