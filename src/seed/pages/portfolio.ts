import { numberedListLargeSeed } from '@/blocks/NumberedList/seed'
import { photoStripSeed } from '@/blocks/ImagePair/seed'

import { enquiry, hero, intro, type PageSeed } from './parts'

/** Portfolio (reference/v7 pf-d-*): the six addresses, until M5 builds the portfolio grid. */
export const portfolioPage: PageSeed = {
  slug: 'portfolio',
  title: 'Portfolio',
  description:
    'Six addresses, six stories: city residences, second homes and Grade A workplaces, from Malabar Hill to Mhatroli.',
  sideways: false,
  layout: [
    hero({
      label: 'From Malabar Hill to Mhatroli',
      sub: 'Six addresses, six stories.',
      title: 'OUR\nPORTFOLIO',
      pattern: '1',
    }),
    intro(
      'Our projects span the hills and heritage streets of South Mumbai, the Alibaug coastline and the business district of Lower Parel.',
      'Every project carries its own name and character, drawn from its setting and developed by SILA. Together they cover city residences, second homes and Grade A workplaces.',
    ),
    numberedListLargeSeed,
    photoStripSeed,
    enquiry(),
  ],
}
