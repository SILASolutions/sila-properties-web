import { existsSync } from 'node:fs'
import path from 'node:path'

import type { Payload } from 'payload'

import type { SeedImage } from './to-input'

/**
 * The seed's photos, src/seed/photos/<name>.jpg: until the owner's originals arrive, crops of the
 * design's own photography (reference/v7), which stays untouched (ADR-0001).
 */
export const REFERENCE_IMAGES = path.resolve('src/seed/photos')

/**
 * The media library entry for each image the seed uses. A supplied file
 * (src/seed/photos/<file>) is uploaded once, with the alt text and focal point the seed
 * gives it, and found again by its file name on the next run. Without the file the slot stays
 * empty and shows its placeholder frame, as the reference does (ADR-0008).
 */
export async function resolveImages(payload: Payload, images: SeedImage[]) {
  const ids = new Map<string, number | null>()
  const missing: string[] = []
  for (const image of images) {
    if (ids.has(image.filename)) continue
    const { docs } = await payload.find({
      collection: 'media',
      where: { filename: { equals: image.filename } },
      limit: 1,
      depth: 0,
    })
    if (docs[0]) {
      ids.set(image.filename, docs[0].id)
      continue
    }
    const filePath = path.join(REFERENCE_IMAGES, image.filename)
    if (!existsSync(filePath)) {
      ids.set(image.filename, null)
      missing.push(image.filename)
      continue
    }
    const created = await payload.create({
      collection: 'media',
      data: { alt: image.alt, focalX: image.focalX ?? 50, focalY: image.focalY ?? 50 },
      filePath,
    })
    ids.set(image.filename, created.id)
  }
  return { ids, missing }
}
