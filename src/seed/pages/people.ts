import { careersBandSeed } from '@/blocks/CareersBand/seed'
import { countedFiguresSeed } from '@/blocks/CountedFigures/seed'
import { itemGridPhotosSeed } from '@/blocks/ItemGrid/seed'
import { rowListSeed } from '@/blocks/RowList/seed'
import { stepPathSeed } from '@/blocks/StepPath/seed'
import type { RowListBlock } from '@/payload-types'

import { enquiry, hero, type PageSeed, spaced, tile } from './parts'

/** What sets SILA's workforce apart, under the step path (no heading of its own). */
const standards: RowListBlock = {
  ...rowListSeed,
  header: { layout: 'none' },
  aside: 'none',
  rows: [
    [
      'Rigorous Selection',
      'Psychometric assessment and background verification before every deployment.',
    ],
    [
      'Structured Induction',
      'A four-day induction, followed by site-specific training and certification.',
    ],
    ['Hospitality Standards', 'Frontline teams trained to five-star service standards.'],
    ['Reliever Pool', 'A trained reserve workforce that ensures uninterrupted service.'],
    [
      'Inclusive Hiring',
      'Opportunities for people with disabilities, women and senior citizens through NGO partnerships.',
    ],
  ].map(([title, text]) => ({ title, text })),
  // 96 frame px under the step path (40 on phones), plus the reference grid's 21 row gap on
  // desktop; the
  // foundation band sits 150 below (24).
  section: {
    spacingTop: 'custom',
    spacingBottom: 'custom',
    customSpacing: { topDesktop: 117, topMobile: 40, bottomDesktop: 150, bottomMobile: 24 },
  },
}

/** People: the workforce, the foundation, engagement and careers. */
export const peoplePage: PageSeed = {
  slug: 'people',
  title: 'People',
  description:
    'An in-house workforce, selected, trained and held to one standard, with the SILA for Change Foundation and SILA Engage.',
  layout: [
    hero({
      label: 'People',
      sub: 'Selected, trained and held to one standard.',
      title: 'THE PEOPLE BEHIND\nEVERY PROMISE.',
      pattern: '0',
    }),
    tile('fm-10', 'Sprinklers watering the lawns of an office campus', {
      name: 'fm-07',
      alt: 'A technician servicing a rooftop air-conditioning unit',
    }),
    stepPathSeed,
    standards,
    countedFiguresSeed,
    // The careers band sits 150 frame px below (24 on phones).
    spaced(itemGridPhotosSeed, { bottom: [150, 24] }),
    careersBandSeed,
    enquiry(),
  ],
}
