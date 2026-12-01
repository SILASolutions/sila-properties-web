import { unstable_cache } from 'next/cache'

import type { PatternId } from '@/motion/halftone/field'
import { tags } from '@/payload/hooks/revalidate'

import { payloadClient } from './cms'
import { pagePath } from './links'
import { openingPattern } from './opening-pattern'

export type VeilPatterns = Record<string, PatternId>

async function load(): Promise<VeilPatterns> {
  const { docs } = await (
    await payloadClient()
  ).find({
    collection: 'pages',
    locale: 'en',
    depth: 0,
    limit: 1000,
    pagination: false,
    overrideAccess: false,
    select: { slug: true, breadcrumbs: true, layout: true },
  })
  const patterns: VeilPatterns = {}
  for (const doc of docs) {
    const path = pagePath(doc)
    const pattern = openingPattern(doc.layout)
    if (path && pattern !== null) patterns[path] = pattern
  }
  return patterns
}

/**
 * Each page's pattern for the page veil, by path (the reference's ROUTE_PAT): the veil that
 * covers a page change takes the pattern the destination opens with. Cached with the pages.
 */
export function getVeilPatterns(): Promise<VeilPatterns> {
  return unstable_cache(load, ['veil-patterns'], { tags: [tags.collection('pages')] })()
}
