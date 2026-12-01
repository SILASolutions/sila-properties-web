import { figureGridSeed } from '@/blocks/FigureGrid/seed'
import { heroFieldSeed } from '@/blocks/HeroField/seed'
import { itemGridSeed } from '@/blocks/ItemGrid/seed'
import { numberedListSeed } from '@/blocks/NumberedList/seed'
import { splitSeed } from '@/blocks/Split/seed'
import { timelineSeed } from '@/blocks/Timeline/seed'

import { beforeBand, enquiry, type PageSeed, spaced } from './parts'

/** About (reference/v7 d-about-*): the story, the journey, the values, the approach, the Group. */
export const aboutPage: PageSeed = {
  slug: 'about',
  title: 'About',
  description:
    'Led by brothers Sahil and Rushabh Vora, SILA Properties develops on one principle: a building should belong to its place.',
  sideways: false,
  layout: [
    heroFieldSeed,
    splitSeed,
    timelineSeed,
    spaced(numberedListSeed, { bottom: [72, 25] }),
    itemGridSeed,
    beforeBand(figureGridSeed),
    enquiry(),
  ],
}
