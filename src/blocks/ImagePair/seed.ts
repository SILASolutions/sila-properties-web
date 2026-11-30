import type { PicturesBlock } from '@/payload-types'
import { refImage } from '@/seed/images'

/** About, "Who we are": a portrait and the building at dusk. */
export const imagePairSeed: PicturesBlock = {
  blockType: 'pictures',
  pictures: 'pair',
  images: [
    {
      image: refImage('fg-about-portrait', 'A floor polishing machine on a sunlit marble floor'),
      columns: 4,
      pattern: '0',
    },
    { image: refImage('13', 'Building at dusk'), columns: 8, pattern: '3' },
  ],
  section: { spacingTop: '150', spacingBottom: 'none' },
}

const STRIP = ['fm-01', 'fm-07', 'fm-10', 'fm-14', 'mhe-04', 'mhe-05', 'fc-05', '13']

/** Home direction A, "Who we are": eight squares of SILA teams at work. */
export const photoStripSeed: PicturesBlock = {
  blockType: 'pictures',
  pictures: 'strip',
  images: STRIP.map((name) => ({ image: refImage(name, 'SILA team at work') })),
  section: { spacingTop: '150', spacingBottom: 'none' },
}
