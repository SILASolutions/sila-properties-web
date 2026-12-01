import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

import { PAGES, seedPath } from '@/seed/pages'
import { seedSite } from '@/seed/run'

/**
 * M6 acceptance: `pnpm seed` rebuilds the reference site, and running it again changes nothing
 * (same records, same links). Runs against the development database, which it seeds.
 */
const COLLECTIONS = [
  'pages',
  'stats',
  'divisions',
  'sectors',
  'clients',
  'people',
  'milestones',
  'projects',
  'forms',
  'media',
] as const

let payload: Payload

/** A value without its array rows' ids (Payload gives rows new ids on each write). */
const withoutIds = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(withoutIds)
    : value && typeof value === 'object'
      ? Object.fromEntries(
          Object.entries(value)
            .filter(([key]) => key !== 'id')
            .map(([key, item]) => [key, withoutIds(item)]),
        )
      : value

async function snapshot() {
  const counts: Record<string, number> = {}
  for (const collection of COLLECTIONS) {
    counts[collection] = (await payload.count({ collection })).totalDocs
  }
  const header = await payload.findGlobal({ slug: 'header', depth: 0 })
  return { counts, header: withoutIds(header.items) }
}

describe('the seed', () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
  }, 120_000)

  it('builds every reference page, and a second run changes nothing', async () => {
    await seedSite(payload)
    const first = await snapshot()
    await seedSite(payload)
    const second = await snapshot()
    expect(second).toEqual(first)

    // Every seeded page is published at its path, with its blocks.
    const { docs } = await payload.find({
      collection: 'pages',
      pagination: false,
      depth: 0,
      draft: false,
    })
    for (const page of PAGES) {
      const doc = docs.find((d) => (d.breadcrumbs?.at(-1)?.url ?? `/${d.slug}`) === seedPath(page))
      const found = doc ?? docs.find((d) => page.slug === 'home' && d.slug === 'home')
      expect(found, `${seedPath(page)} is published`).toBeDefined()
      expect(found?._status).toBe('published')
      expect(found?.layout?.length, `${seedPath(page)} has its blocks`).toBe(page.layout.length)
    }
    // Two full runs: with the reference's 82 photos attached (ADR-0015 §12), each takes a few
    // minutes on a laptop that's also serving the site.
  }, 900_000)

  it('points the chrome at the seeded pages, not at typed URLs', async () => {
    const header = await payload.findGlobal({ slug: 'header', depth: 0 })
    const about = header.items?.find((item) => item.label === 'About')
    expect(about?.link?.type).toBe('internal')
    expect(typeof about?.link?.page).toBe('number')
  })
})
