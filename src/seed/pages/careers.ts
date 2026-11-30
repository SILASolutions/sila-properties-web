import { careersApplySeed } from '@/blocks/CareersApply/seed'
import { jobsListSeed } from '@/blocks/JobsList/seed'
import { rowListSeed } from '@/blocks/RowList/seed'
import type { JobsListBlock, RowListBlock } from '@/payload-types'

import { hero, type PageSeed } from './parts'

/**
 * Careers (M9; no reference design, ADR-0001): the hero, why SILA (the reference's standards for
 * its people, from the People page), the open roles and the open application. Built from the
 * site's blocks. It has its own application form, so no enquiry band.
 */
const why: RowListBlock = {
  ...rowListSeed,
  header: {
    layout: 'stacked',
    label: 'Why SILA',
    title: 'TRAINED, VALUED AND TRUSTED.',
    wideTitle: true,
  },
  aside: 'none',
  rows: [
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
  section: { spacingTop: '150', spacingBottom: '72' },
}

const roles: JobsListBlock = {
  ...jobsListSeed,
  header: { layout: 'stacked', label: 'Open roles', title: 'FIND YOUR NEXT ROLE.' },
  emptyText: 'No roles are open right now. Send an open application below.',
}

export const careersPage: PageSeed = {
  slug: 'careers',
  title: 'Careers',
  description:
    'Open roles across facility management, advisory, equipment and food services, and an open application for everything else.',
  layout: [
    hero({
      label: 'Careers',
      sub: 'Join a team that is trained, valued and trusted to make places work better every day.',
      title: 'GROW WITH\nSILA.',
      pattern: '0',
    }),
    why,
    roles,
    careersApplySeed,
  ],
}
