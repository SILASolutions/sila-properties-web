import { careersApplySeed } from '@/blocks/CareersApply/seed'
import { careersBandSeed } from '@/blocks/CareersBand/seed'
import { itemGridPhotosSeed } from '@/blocks/ItemGrid/seed'
import { jobsListSeed } from '@/blocks/JobsList/seed'

import { hero, type PageSeed } from './parts'

/**
 * Careers (reference/v7 d-careers-*): why SILA, how we work, the open roles and the open
 * application. It has its own application form, so no enquiry band.
 */
export const careersPage: PageSeed = {
  slug: 'careers',
  title: 'Careers',
  description:
    'We measure our work by how well a building serves people long after it opens. If that’s how you think too, we’d like to hear from you.',
  sideways: false,
  layout: [
    hero({
      label: 'Careers at SILA Properties',
      sub: 'We’d like to hear from you.',
      title: 'BUILD WHAT\nLASTS',
      pattern: '0',
    }),
    itemGridPhotosSeed,
    careersBandSeed,
    jobsListSeed,
    careersApplySeed,
  ],
}
