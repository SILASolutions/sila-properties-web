import type { TileImageBlock } from '@/payload-types'
import { refImage } from '@/seed/images'

/** Integrated Facility Management, under the hero. */
export const tileImageSeed: TileImageBlock = {
  blockType: 'tileImage',
  image: refImage('fm-01', 'Housekeeping'),
  edge: 'r',
  section: { spacingTop: 'none', spacingBottom: 'none' },
}
