import { notFound, redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'

import { getServerSideURL } from '@/lib/get-url'
import { pagePath } from '@/lib/links'
import type { Page } from '@/payload-types'
import { canPublish, hasRole } from '@/payload/access/roles'

import { pageDocOf } from './changes'
import { NewPage } from './NewPage'
import { blockCatalog, mediaIdsIn, mediaInfo, starterBlocks } from './server'
import { VisualEditor } from './VisualEditor'

/** Settings only the form changes, named for the list shown before publishing (ADR-0027). */
const FORM_ONLY: [keyof Page, string][] = [
  ['slug', 'Address'],
  ['parent', 'Where it sits'],
  ['sideways', 'Scrolling sideways'],
  ['hideFooterOnDesktop', 'The footer on desktop'],
]

/**
 * The visual editor, /admin/visual/:id (ADR-0024): a page as it looks on the site, changed by
 * clicking on it. The words and pictures are saved to the page's draft, as in the form; editors
 * submit for review, publishers publish.
 */
export async function VisualEditorView({ initPageResult, params }: AdminViewServerProps) {
  const { req, permissions } = initPageResult
  const segments = (params?.segments as string[] | undefined) ?? []
  const id = segments[segments.indexOf('visual') + 1]
  if (!req.user)
    redirect(`/admin/login?redirect=${encodeURIComponent(`/admin/visual/${id ?? ''}`)}`)
  if (!id) notFound()

  // A new page: its name, address and starting layout, then the editor (ADR-0027).
  if (id === 'new') {
    if (!permissions?.collections?.pages?.create) notFound()
    const { docs } = await req.payload.find({
      collection: 'pages',
      draft: true,
      depth: 0,
      limit: 500,
      pagination: false,
      sort: 'title',
      overrideAccess: false,
      user: req.user,
      select: { title: true, slug: true, breadcrumbs: true },
    })
    return (
      <NewPage
        pages={docs.map((doc) => ({
          id: doc.id,
          title: doc.title || 'Untitled',
          path: pagePath({ slug: doc.slug, breadcrumbs: doc.breadcrumbs }) ?? '/',
        }))}
        catalog={blockCatalog(req.payload)}
        starters={await starterBlocks(req.payload)}
      />
    )
  }
  if (!permissions?.collections?.pages?.update) notFound()

  const page = (await req.payload
    .findByID({
      collection: 'pages',
      id,
      draft: true,
      depth: 0,
      overrideAccess: false,
      user: req.user,
    })
    .catch(() => null)) as Page | null
  if (!page) notFound()

  // What the site shows now, to tell what the draft changes (ADR-0027). A draft is saved as a
  // version only: the page itself stays as last published.
  const published = (await req.payload
    .findByID({
      collection: 'pages',
      id,
      draft: false,
      depth: 0,
      overrideAccess: false,
      user: req.user,
    })
    .catch(() => null)) as Page | null
  const live = published?._status === 'published' ? published : null
  const formChanges = live
    ? FORM_ONLY.filter(
        ([key]) => JSON.stringify(page[key] ?? null) !== JSON.stringify(live[key] ?? null),
      ).map(([, label]) => label)
    : []

  const catalog = blockCatalog(req.payload)
  const liveDoc = live ? pageDocOf(live) : null
  const [starters, media, settings, notes] = await Promise.all([
    starterBlocks(req.payload),
    mediaInfo(req.payload, [
      ...mediaIdsIn(page.layout ?? [], catalog),
      ...(liveDoc?.meta?.image ? [liveDoc.meta.image] : []),
      ...(pageDocOf(page).meta?.image ? [pageDocOf(page).meta!.image!] : []),
    ]),
    req.payload.findGlobal({ slug: 'site-settings', depth: 0 }).catch(() => null),
    // Review notes still open on this page (ADR-0027).
    req.payload
      .find({
        collection: 'review-notes',
        where: { and: [{ page: { equals: page.id } }, { resolved: { not_equals: true } }] },
        sort: 'createdAt',
        depth: 1,
        limit: 200,
        pagination: false,
        overrideAccess: false,
        user: req.user,
        populate: { users: { name: true, email: true } },
      })
      .then(({ docs }) =>
        docs.map((note) => ({
          id: note.id,
          section: note.section || null,
          body: note.body,
          author:
            note.author && typeof note.author === 'object'
              ? note.author.name || note.author.email
              : 'A publisher',
          createdAt: note.createdAt,
        })),
      )
      .catch(() => []),
  ])
  const path = pagePath({ slug: page.slug, breadcrumbs: page.breadcrumbs }) ?? '/'
  // Draft mode for this signed-in person, then the page: still (no motion), stacked, with the
  // editor's side awake (`sila-edit`).
  const preview = `/api/preview?${new URLSearchParams({
    path: `${path}?still&sila-edit`,
    previewSecret: process.env.PREVIEW_SECRET || '',
  }).toString()}`

  return (
    <VisualEditor
      page={{
        id: page.id,
        title: page.title,
        path,
        status: page._status ?? 'draft',
        reviewStatus: (page as { reviewStatus?: string | null }).reviewStatus ?? null,
        reviewNote: (page as { reviewNote?: string | null }).reviewNote ?? null,
        layout: (page.layout ?? []) as never,
        meta: pageDocOf(page).meta ?? null,
      }}
      live={liveDoc}
      formChanges={formChanges}
      preview={preview}
      catalog={catalog}
      starters={starters}
      media={media}
      canPublish={canPublish(req.user)}
      editorOnly={hasRole(req.user, 'editor') && !canPublish(req.user)}
      me={Number(req.user.id)}
      notes={notes}
      site={{
        name: settings?.siteName ?? '',
        description: settings?.seo?.description ?? '',
        url: getServerSideURL(),
      }}
    />
  )
}
