import type { TileImageBlock } from '@/payload-types'
import { refImage } from '@/seed/images'

/** About, under the hero (reference/v7 d-about-1): the lobby looking onto the garden. */
export const tileImageSeed: TileImageBlock = {
  blockType: 'tileImage',
  image: refImage('about-lobby', 'A double-height lobby looking onto a garden'),
  edge: 'r',
  section: { spacingTop: 'none', spacingBottom: 'none' },
}
