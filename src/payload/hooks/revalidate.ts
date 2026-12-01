import { revalidateTag } from 'next/cache'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  PayloadRequest,
} from 'payload'

/**
 * Cache tags (CLAUDE.md Payload rules). The site's data functions (src/lib/cms.ts) tag what
 * they cache with these, and every collection and global revalidates its tags on change, so a
 * publish shows on the site within seconds, with no redeploy.
 */
export const tags = {
  collection: (slug: string) => `collection:${slug}`,
  doc: (slug: string, id: string | number) => `doc:${slug}:${id}`,
  global: (slug: string) => `global:${slug}`,
}

/**
 * Stale content is never served after a change (`expire: 0`): an editor who publishes and
 * reloads sees the new version. Changes always happen inside a request: admin and API saves, and
 * jobs (scheduled publishing), which run through /api/jobs/run on every host (Vercel Cron, or
 * src/lib/local-cron.ts). Outside Next.js (seed scripts, tests) there's no site cache, so the
 * failure is logged, not thrown.
 */
function revalidate(req: PayloadRequest, ...list: string[]) {
  if (req.context?.disableRevalidate) return
  for (const tag of list) {
    try {
      revalidateTag(tag, { expire: 0 })
    } catch (error) {
      req.payload.logger.debug({ err: error, msg: `Couldn't revalidate ${tag}` })
    }
  }
}

export const revalidateCollectionChange: CollectionAfterChangeHook = ({ collection, doc, req }) => {
  revalidate(req, tags.collection(collection.slug), tags.doc(collection.slug, doc.id))
  return doc
}

export const revalidateCollectionDelete: CollectionAfterDeleteHook = ({ collection, doc, req }) => {
  revalidate(req, tags.collection(collection.slug), tags.doc(collection.slug, doc?.id))
  return doc
}

export const revalidateGlobalChange: GlobalAfterChangeHook = ({ global, doc, req }) => {
  revalidate(req, tags.global(global.slug))
  return doc
}
