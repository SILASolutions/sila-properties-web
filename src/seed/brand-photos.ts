import path from 'node:path'

import type { Payload } from 'payload'

/** Where the brand's photos are kept: the SILA Solutions photo library, as supplied. */
export const BRAND_PHOTOS_DIR = path.resolve('src/seed/brand-photos')

export type BrandPhoto = { file: string; alt: string; focalX?: number; focalY?: number }

/**
 * The SILA Solutions photo library (ADR-0025): sixteen approved photos, put in Media with their
 * descriptions so editors can choose them. The site's own frames keep their photos; these are
 * there to use.
 */
export const BRAND_PHOTOS: BrandPhoto[] = [
  {
    file: '01-lobby-silhouette-amber.jpg',
    alt: 'A person crossing a lobby, a silhouette against a wall of amber light',
    focalX: 55,
  },
  {
    file: '02-aerial-business-campus.jpg',
    alt: 'An aerial view of a business campus with green roofs and tree-lined roads',
  },
  {
    file: '03-executive-looking-up-tower.jpg',
    alt: 'An executive looking up at a tall glass tower in warm evening light',
    focalX: 60,
  },
  {
    file: '04-technician-installing-joinery.jpg',
    alt: 'A technician kneeling to install a door frame',
  },
  {
    file: '05-technician-installing-cctv.jpg',
    alt: 'A technician installing a security camera under a concrete canopy',
    focalX: 45,
  },
  {
    file: '06-landscaped-garden-path.jpg',
    alt: 'A curving path through a landscaped garden with palms',
  },
  {
    file: '07-facade-cleaning-boom-lift.jpg',
    alt: 'A worker on a boom lift cleaning the glass of a tall facade',
  },
  { file: '08-paint-roller-tray.jpg', alt: 'A paint roller resting in its tray, in hard sunlight' },
  { file: '09-palm-shadow-timber-interior.jpg', alt: 'A palm’s shadow on a timber-panelled wall' },
  { file: '10-worker-helmet-plastering.jpg', alt: 'A worker in a blue hard hat plastering a wall' },
  {
    file: '11-rope-access-facade-bw.jpg',
    alt: 'A rope-access worker abseiling down a building facade, in black and white',
  },
  {
    file: '12-professional-reclining-office.jpg',
    alt: 'A professional leaning back in a chair by a full-height office window',
  },
  {
    file: '13-spray-finishing-bw.jpg',
    alt: 'A hand spray-finishing a surface, in black and white',
  },
  { file: '14-mason-carrying-block.jpg', alt: 'A mason carrying a white building block' },
  { file: '15-glass-towers-sky.jpg', alt: 'Two glass towers seen from below against a blue sky' },
  {
    file: '16-window-cleaning-glass-facade.jpg',
    alt: 'A squeegee cleaning a glass facade that reflects the sky',
  },
]

/** Puts each brand photo in Media once; a later run finds it by its file name. */
export async function seedBrandPhotos(payload: Payload) {
  for (const photo of BRAND_PHOTOS) {
    const { docs } = await payload.find({
      collection: 'media',
      where: { filename: { equals: photo.file } },
      limit: 1,
      depth: 0,
    })
    if (docs[0]) continue
    await payload.create({
      collection: 'media',
      data: { alt: photo.alt, focalX: photo.focalX ?? 50, focalY: photo.focalY ?? 50 },
      filePath: path.join(BRAND_PHOTOS_DIR, photo.file),
    })
  }
}
