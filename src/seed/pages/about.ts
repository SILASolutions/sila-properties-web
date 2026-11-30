import { heroFieldSeed } from '@/blocks/HeroField/seed'
import { leadersSliderSeed } from '@/blocks/LeadersSlider/seed'
import { splitSeed } from '@/blocks/Split/seed'
import { statGroupsSeed } from '@/blocks/StatGroups/seed'
import { timelineSeed } from '@/blocks/Timeline/seed'
import { valuesSeed } from '@/blocks/Values/seed'

import { beforeBand, enquiry, type PageSeed, spaced } from './parts'

/** About: who SILA is, its figures, its values, its journey and its leadership. */
export const aboutPage: PageSeed = {
  slug: 'about',
  title: 'About',
  description:
    'One partner for the life of every asset: who SILA is, the figures behind it, its values, its journey and the team that leads it.',
  layout: [
    heroFieldSeed,
    splitSeed,
    statGroupsSeed,
    // The journey band sits 72 frame px below (25 on phones).
    spaced(valuesSeed, { bottom: [72, 25] }),
    timelineSeed,
    beforeBand(leadersSliderSeed),
    enquiry(),
  ],
}
