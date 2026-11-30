import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { draftMode } from 'next/headers'
import {
  type CollectionSlug,
  type DataFromCollectionSlug,
  type DataFromGlobalSlug,
  getPayload,
  type GlobalSlug,
  type Where,
} from 'payload'
import { cache } from 'react'

import type { Locale } from '@/i18n/config'
import { tags } from '@/payload/hooks/revalidate'

/**
 * The site's reads from the CMS. Published content is cached under the tags the Payload hooks
 * revalidate (src/payload/hooks/revalidate.ts), so a publish shows within seconds; draft mode
 * (live preview) always reads fresh drafts.
 *
 * `unstable_cache` is what Next.js 16 offers without turning on Cache Components, which would
 * change how every route renders; that switch is left for a deliberate decision.
 *
 * Each read is also made once per request (React's `cache`): a page and its layout often ask
 * for the same global, and two reads of a cache entry being rewritten after a publish could
 * meet a half-written file on the development server (ADR-0014).
 */
export const payloadClient = cache(() => getPayload({ config: configPromise }))

const isDraft = async () => (await draftMode()).isEnabled

const globalOnce = cache(async (slug: GlobalSlug, locale: Locale) => {
  const draft = await isDraft()
  const load = async () =>
    (await payloadClient()).findGlobal({ slug, locale, fallbackLocale: 'en', draft, depth: 2 })
  if (draft) return load()
  return unstable_cache(load, ['global', slug, locale], { tags: [tags.global(slug)] })()
})

/** A global in one language, falling back to English field by field. */
export function getGlobal<S extends GlobalSlug>(
  slug: S,
  locale: Locale,
): Promise<DataFromGlobalSlug<S>> {
  return globalOnce(slug, locale) as Promise<DataFromGlobalSlug<S>>
}

/** Every stat's value by key, for {{stat:key}} tokens and stat references. */
export const getStatValues = cache(async function getStatValues(
  locale: Locale,
): Promise<Record<string, string>> {
  const load = async () => {
    const { docs } = await (
      await payloadClient()
    ).find({
      collection: 'stats',
      locale,
      fallbackLocale: 'en',
      limit: 0,
      pagination: false,
      select: { key: true, value: true },
    })
    return Object.fromEntries(docs.map((stat) => [stat.key, stat.value]))
  }
  return unstable_cache(load, ['stats', locale], { tags: [tags.collection('stats')] })()
})

/**
 * Every published document of a small collection (divisions, sectors, clients, people,
 * milestones) in one language, sorted by its order. Cached under the collection's tag.
 */
export function getCollection<S extends CollectionSlug>(
  slug: S,
  locale: Locale,
  options: { sort?: string; where?: Where; depth?: number } = {},
): Promise<DataFromCollectionSlug<S>[]> {
  // The options as a string, so equal queries in one request share one read.
  return collectionOnce(slug, locale, JSON.stringify(options)) as Promise<
    DataFromCollectionSlug<S>[]
  >
}

const collectionOnce = cache(async (slug: CollectionSlug, locale: Locale, key: string) => {
  const options = JSON.parse(key) as { sort?: string; where?: Where; depth?: number }
  const load = async () => {
    const { docs } = await (
      await payloadClient()
    ).find({
      collection: slug,
      locale,
      fallbackLocale: 'en',
      sort: options.sort ?? 'order',
      where: options.where,
      depth: options.depth ?? 1,
      limit: 0,
      pagination: false,
      overrideAccess: false,
    })
    return docs
  }
  return unstable_cache(load, ['collection', slug, locale, key], {
    tags: [tags.collection(slug)],
  })()
})
