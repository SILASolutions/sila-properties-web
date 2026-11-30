import type { Media } from '@/payload-types'

/**
 * Reference images for block seeds. Each names the reference's asset (assets/img/<name>.jpg);
 * the full seed (M6) uploads those files to Media and swaps them in by name. Until then, the
 * kitchen sink and tests show one sample photo in their place (public/samples).
 */
const sampleUrl = '/samples/sample.jpg'

export function refImage(name: string, alt: string, focal: { x?: number; y?: number } = {}): Media {
  return {
    id: 0,
    alt,
    url: sampleUrl,
    filename: `${name}.jpg`,
    mimeType: 'image/jpeg',
    width: 1200,
    height: 800,
    focalX: focal.x ?? 50,
    focalY: focal.y ?? 50,
    updatedAt: '2026-11-05T00:00:00.000Z',
    createdAt: '2026-11-05T00:00:00.000Z',
  }
}
