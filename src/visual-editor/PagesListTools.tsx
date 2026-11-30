import Link from 'next/link'
import type { BeforeListTableServerProps } from 'payload'

import { pagePath } from '@/lib/links'

import { type PageCard, PagesGrid } from './PagesGrid'

/**
 * Above the Pages list (ADR-0027): a new page from a starting layout, and the pages as pictures:
 * each page as the site shows it, with whether it has changes not yet live, waits for review or
 * has review notes open. A click opens it in the visual editor. Staff text, like the admin's.
 */
export async function PagesListTools({ payload, user }: BeforeListTableServerProps) {
  if (!user) return null
  const asUser = { overrideAccess: false, user, depth: 0, pagination: false, limit: 500 } as const
  const [live, latest, notes] = await Promise.all([
    payload.find({
      collection: 'pages',
      ...asUser,
      draft: false,
      select: { slug: true, breadcrumbs: true, _status: true },
    }),
    payload.find({
      collection: 'pages',
      ...asUser,
      draft: true,
      sort: 'title',
      select: {
        title: true,
        slug: true,
        breadcrumbs: true,
        _status: true,
        reviewStatus: true,
        updatedAt: true,
        layout: true,
      },
    }),
    payload
      .find({
        collection: 'review-notes',
        ...asUser,
        limit: 5000,
        where: { resolved: { not_equals: true } },
        select: { page: true },
      })
      .catch(() => ({ docs: [] as { page: unknown }[] })),
  ])
  const published = new Map(live.docs.map((doc) => [doc.id, doc]))
  const open = new Map<number, number>()
  for (const note of notes.docs) {
    const page =
      typeof note.page === 'object' && note.page
        ? (note.page as { id: number }).id
        : Number(note.page)
    open.set(page, (open.get(page) ?? 0) + 1)
  }

  const cards: PageCard[] = latest.docs.map((doc) => {
    const site = published.get(doc.id)
    const isLive = site?._status === 'published'
    const where = site ?? doc
    return {
      id: doc.id,
      title: doc.title || 'Untitled',
      // Where the site shows it: as published, if it is.
      path: pagePath({ slug: where.slug, breadcrumbs: where.breadcrumbs }) ?? '/',
      live: isLive,
      changes: isLive && doc._status === 'draft',
      review: (doc as { reviewStatus?: string | null }).reviewStatus ?? 'none',
      notes: open.get(doc.id) ?? 0,
      updatedAt: doc.updatedAt,
      sketch: (doc.layout ?? [])
        .slice(0, 6)
        .map((block) => `/block-thumbnails/${block.blockType}.jpg`),
    }
  })

  return (
    <div className="sila-pages-tools">
      <div className="sila-pages-tools__bar">
        <Link className="sila-ve-btn sila-ve-btn--primary" href="/admin/visual/new">
          + New page from a layout
        </Link>
        <span>Name it, pick a starting layout, then change it on the page itself.</span>
      </div>
      <PagesGrid cards={cards} />
    </div>
  )
}
