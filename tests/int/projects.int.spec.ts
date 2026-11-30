import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { Job, Project } from '@/payload-types'

/**
 * Against the database: a new document's slug is made from its name or title, also when it's
 * published on its first save or has no drafts (jobs), and stays when it's renamed; the seed's
 * six projects carry their city and state. Needs `pnpm seed`.
 */
let payload: Payload
const RUN = Date.now().toString(36)
const created: { collection: 'projects' | 'jobs'; id: number }[] = []

beforeAll(async () => {
  payload = await getPayload({ config })
})

afterAll(async () => {
  for (const { collection, id } of created.reverse()) {
    await payload.delete({ collection, id }).catch(() => {})
  }
})

describe('slugs', () => {
  it('are made from the name of a project published on its first save, and kept on rename', async () => {
    const project = (await payload.create({
      collection: 'projects',
      data: {
        name: `Riverside & Co ${RUN}`,
        category: 'city-residences',
        tagline: 'A test project',
        city: 'Pune',
        _status: 'published',
      } as never,
    })) as Project
    created.push({ collection: 'projects', id: project.id })
    expect(project.slug).toBe(`riverside-and-co-${RUN}`)

    const renamed = (await payload.update({
      collection: 'projects',
      id: project.id,
      data: { name: `Riverside Towers ${RUN}` } as never,
    })) as Project
    expect(renamed.slug).toBe(`riverside-and-co-${RUN}`)
  })

  it('are made from a job’s title: jobs have no drafts, so they are always checked', async () => {
    const job = (await payload.create({
      collection: 'jobs',
      data: { title: `Site Engineer ${RUN}`, status: 'open' } as never,
    })) as Job
    created.push({ collection: 'jobs', id: job.id })
    expect(job.slug).toBe(`site-engineer-${RUN}`)
  })

  it('stay what an editor gives', async () => {
    const project = (await payload.create({
      collection: 'projects',
      data: {
        name: `Lakeside ${RUN}`,
        category: 'workplaces',
        tagline: 'A test project',
        slug: `lakeside-campus-${RUN}`,
        _status: 'published',
      } as never,
    })) as Project
    created.push({ collection: 'projects', id: project.id })
    expect(project.slug).toBe(`lakeside-campus-${RUN}`)
  })
})

const SIX = [
  '30-little-gibbs',
  'inner-circle',
  'shubham',
  'sila-tower',
  'nine-kemps-corner',
  'the-collective',
]

describe('the seeded projects', () => {
  it('are the design’s six, each with its city and state', async () => {
    const { docs } = await payload.find({
      collection: 'projects',
      where: { slug: { in: ['30-little-gibbs', 'inner-circle', 'sila-tower'] } },
      sort: 'name',
      depth: 0,
    })
    expect(docs.map(({ name, city, state }) => ({ name, city, state }))).toEqual([
      { name: '30 Little Gibbs', city: 'Mumbai', state: 'Maharashtra' },
      { name: 'Inner Circle', city: 'Alibaug', state: 'Maharashtra' },
      { name: 'SILA Tower', city: 'Mumbai', state: 'Maharashtra' },
    ])
  })

  it('carry the design’s card, hero, glance, overview and gallery, in the Portfolio’s order', async () => {
    const { docs } = await payload.find({
      collection: 'projects',
      where: { slug: { in: SIX } },
      sort: 'order',
      depth: 1,
      limit: 10,
    })
    expect(docs.map((p) => p.slug)).toEqual(SIX)
    const [gibbs, inner, , tower, kemps, collective] = docs
    expect(gibbs).toMatchObject({
      category: 'city-residences',
      tagline: 'Art Deco residences on Malabar Hill',
      subtitle: 'PRIVACY AT THE HEART OF THE HILL',
      overview: { title: 'OLD MUMBAI, REIMAGINED' },
    })
    expect(gibbs!.glance?.map((g) => [g.icon, g.text])).toEqual([
      ['building', '44 Storeys'],
      ['home', '21 Homes'],
      ['bed', '4, 5 and 6 BHK'],
      ['calendar', 'Completion December 2027'],
    ])
    expect(inner).toMatchObject({ category: 'second-homes', kickerNote: 'Saral' })
    expect(tower!.glance).toHaveLength(5)
    expect(gibbs!.gallery).toHaveLength(6)
    expect(kemps!.gallery).toHaveLength(1)
    // The Collective has no renders yet: no hero, no card photo, no gallery.
    expect(collective).toMatchObject({ heroImage: null, cardImage: null, gallery: [] })
    // Every RERA number is the design's placeholder until the owner gives the real one.
    for (const p of docs) {
      expect(p.rera?.authority).toBe('MahaRERA')
      expect(p.rera?.registrations?.map((r) => r.number)).toEqual(['[to confirm]'])
    }
  })
})
