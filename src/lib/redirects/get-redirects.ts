import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { tags } from '@/payload/hooks/revalidate'

export async function getRedirects(depth = 1) {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'redirects',
    depth,
    limit: 0,
    pagination: false,
  })
  return docs
}

/**
 * All redirects, cached under the redirects' and the pages' tags: the site's hooks refresh them
 * when a redirect is saved or deleted, and when a page a redirect points to changes its address
 * (src/payload/site-hooks-plugin.ts).
 */
export const getCachedRedirects = () =>
  unstable_cache(async () => getRedirects(), ['redirects', 'by-collection-tags'], {
    tags: [tags.collection('redirects'), tags.collection('pages')],
  })
