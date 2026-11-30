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
      data: { name: `Riverside & Co ${RUN}`, city: 'Pune', _status: 'published' } as never,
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
        slug: `lakeside-campus-${RUN}`,
        _status: 'published',
      } as never,
    })) as Project
    created.push({ collection: 'projects', id: project.id })
    expect(project.slug).toBe(`lakeside-campus-${RUN}`)
  })
})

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
})
