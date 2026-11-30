import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

/**
 * A media file still used can't be deleted (ADR-0019): Postgres would drop its references
 * silently, and the page using it would lose the photo on the live site.
 */
vi.mock('next/cache', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/cache')>()),
  revalidateTag: () => {},
  revalidatePath: () => {},
}))

const RUN = Date.now().toString(36)
let payload: Payload
const made: { collection: 'media' | 'projects'; id: number }[] = []

beforeAll(async () => {
  payload = await getPayload({ config })
})

afterAll(async () => {
  for (const { collection, id } of made.reverse())
    await payload.delete({ collection, id }).catch(() => {})
})

describe('deleting media', () => {
  it('refuses a file still in use and says where; deletes it once it’s free', async () => {
    const data = await sharp({
      create: { width: 8, height: 8, channels: 3, background: { r: 7, g: 26, b: 38 } },
    })
      .png()
      .toBuffer()
    const image = await payload.create({
      collection: 'media',
      data: { alt: `Usage ${RUN}` },
      file: { data, mimetype: 'image/png', name: `usage-${RUN}.png`, size: data.length },
    })
    made.push({ collection: 'media', id: image.id })
    const project = await payload.create({
      collection: 'projects',
      data: {
        name: `Usage ${RUN}`,
        category: 'city-residences',
        tagline: 'Usage',
        heroImage: image.id,
      },
      draft: true,
    })
    made.push({ collection: 'projects', id: project.id })

    await expect(payload.delete({ collection: 'media', id: image.id })).rejects.toThrow(
      /still used: Projects \(1\)/,
    )
    expect(await payload.findByID({ collection: 'media', id: image.id })).toBeDefined()

    await payload.update({
      collection: 'projects',
      id: project.id,
      data: { heroImage: null },
      draft: false,
    })
    await payload.delete({ collection: 'media', id: image.id })
    await expect(payload.findByID({ collection: 'media', id: image.id })).rejects.toThrow()
  })
})
