import { revalidateTag } from 'next/cache'
import type { Endpoint } from 'payload'

import { hasCronSecret } from '@/lib/cron-secret'

import { isSuperAdmin } from '../access/roles'
import { tags } from '../hooks/revalidate'

/**
 * Refreshes the whole site cache: every collection's and global's tag. For changes made outside
 * the running site, such as `pnpm seed` (which calls it when SEED_SITE_URL is set). Super admins
 * or the CRON_SECRET bearer only.
 */
export const revalidateSiteEndpoint: Endpoint = {
  path: '/site/revalidate',
  method: 'post',
  handler: async (req) => {
    if (!isSuperAdmin(req.user) && !hasCronSecret(req.headers)) {
      return Response.json(
        { error: { code: 'unauthorized', message: 'Super admins only.' } },
        { status: 401 },
      )
    }
    const list = [
      ...req.payload.config.collections.map((c) => tags.collection(c.slug)),
      ...req.payload.config.globals.map((g) => tags.global(g.slug)),
    ]
    for (const tag of list) revalidateTag(tag, { expire: 0 })
    return Response.json({ revalidated: list.length })
  },
}
