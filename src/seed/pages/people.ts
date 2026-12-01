import { ctaBandSeed } from '@/blocks/CTABand/seed'
import { leadersSliderSeed } from '@/blocks/LeadersSlider/seed'

import { beforeBand, enquiry, hero, type PageSeed } from './parts'

/** People (reference/v7 d-people-*): the founders and the Properties team, then work with us. */
export const peoplePage: PageSeed = {
  slug: 'people',
  title: 'People',
  description:
    'The founders and the Properties team behind every SILA address, and the partners we build with.',
  sideways: false,
  layout: [
    hero({
      label: 'People',
      sub: 'The people behind every address.',
      title: 'GLOBAL EXPERIENCE,\nMUMBAI ROOTS',
      pattern: '0',
    }),
    beforeBand(leadersSliderSeed),
    ctaBandSeed,
    enquiry(),
  ],
}
