import type { PicturesBlock } from '@/payload-types'
import { refImage } from '@/seed/images'

/** About, "Our story": the lobby and the craft of building (reference/v7 d-about-1, d-about-3). */
export const imagePairSeed: PicturesBlock = {
  blockType: 'pictures',
  pictures: 'pair',
  images: [
    {
      image: refImage('about-craft', 'A welder at work on a steel frame'),
      columns: 4,
      pattern: '0',
    },
    {
      image: refImage('about-lobby', 'A double-height lobby looking onto a garden'),
      columns: 8,
      pattern: '3',
    },
  ],
  section: { spacingTop: '150', spacingBottom: 'none' },
}

/** The six projects, a square each (reference/v7 pf-d-all). */
const STRIP: [string, string][] = [
  ['project-30-little-gibbs', '30 Little Gibbs, Malabar Hill'],
  ['project-inner-circle', 'Inner Circle, Saral, Alibaug'],
  ['project-shubham', 'Shubham'],
  ['project-sila-tower', 'SILA Tower, Lower Parel'],
  ['project-nine-kemps-corner', 'Nine Kemps Corner'],
  ['project-the-collective', 'The Collective, Mhatroli'],
]

/** Home: a strip of the six projects. */
export const photoStripSeed: PicturesBlock = {
  blockType: 'pictures',
  pictures: 'strip',
  images: STRIP.map(([name, alt]) => ({ image: refImage(name, alt) })),
  section: { spacingTop: '150', spacingBottom: 'none' },
}
