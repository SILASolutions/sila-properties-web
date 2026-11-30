import type { RowListBlock } from '@/payload-types'

/** Careers, "How we work" (reference/v7 d-careers-1): the three values, under a full-width title. */
export const rowListSeed: RowListBlock = {
  blockType: 'rowList',
  header: {
    layout: 'stacked',
    label: 'Right conduct, in practice',
    title: 'OUR VALUES.',
    wideTitle: true,
  },
  rows: [
    [
      'Proactiveness',
      'We anticipate. We study how people, places and markets are changing, and we make today’s decisions with tomorrow’s conditions in mind.',
    ],
    [
      'Honesty',
      'We are accountable. We know the details of what we build, communicate clearly and fairly, and own each commitment from promise to completion.',
    ],
    [
      'Relationships',
      'We build lasting partnerships. We listen to the communities around each project and bring the right expertise together, so each place earns the trust of the people who use it.',
    ],
  ].map(([title, text]) => ({ title, text })),
  section: { spacingTop: '150', spacingBottom: '150' },
}
