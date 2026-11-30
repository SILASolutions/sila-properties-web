import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { ClientGroupsBlock, Job, Page, Project } from '@/payload-types'

/**
 * M11 against the database: a new document's slug is made from its name or title, also when it's
 * published on its first save or has no drafts (jobs), and stays when it's renamed; the seed's
 * projects carry their city, state and place, and every sector its slug; the Clients page's
 * groups point at Projects and Clients rather than copying them. Needs `pnpm seed`.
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

describe('the seeded directory', () => {
  it('names projects without their city, with the city’s state and place', async () => {
    const { docs } = await payload.find({
      collection: 'projects',
      where: { slug: { equals: 'altimus-mumbai' } },
      depth: 1,
    })
    expect(docs[0]).toMatchObject({
      name: 'Altimus',
      city: 'Mumbai',
      state: 'Maharashtra',
      geo: { lat: 19.076, lng: 72.8777 },
    })
    // A suffix that isn't a city stays in the name, with no place.
    const { docs: taj } = await payload.find({
      collection: 'projects',
      where: { slug: { equals: 'taj-pilibhit-house' } },
    })
    expect(taj[0]).toMatchObject({ name: 'Taj, Pilibhit House', city: null })
  })

  it('gives every sector a slug for the address', async () => {
    const { docs } = await payload.find({ collection: 'sectors', limit: 0, depth: 0 })
    expect(docs.length).toBeGreaterThan(0)
    for (const sector of docs) expect(sector.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it('has the Clients page’s groups point at Projects and Clients', async () => {
    const { docs } = await payload.find({
      collection: 'pages',
      where: { slug: { equals: 'clients' } },
      depth: 1,
    })
    const block = ((docs[0] as Page).layout ?? []).find(
      (item): item is ClientGroupsBlock => item.blockType === 'clientGroups',
    )!
    const commercial = block.projectGroups?.[0]
    expect(commercial?.title).toBe('Commercial')
    const projects = (commercial?.projects ?? []) as Project[]
    expect(projects).toHaveLength(7)
    expect(projects[0]).toMatchObject({ name: 'Godrej One & Godrej Two', city: 'Mumbai' })
    expect(block.nameGroups?.[0]?.clients).toHaveLength(9)
  })
})
