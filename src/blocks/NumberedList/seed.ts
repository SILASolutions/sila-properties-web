import type { NumberedListBlock } from '@/payload-types'

/** About, "Our values" (reference/v7 d-about-3). */
export const numberedListSeed: NumberedListBlock = {
  blockType: 'numberedList',
  header: {
    layout: 'wide',
    label: 'The conduct behind the craft',
    title: 'OUR VALUES.',
    titleWidth: 668,
    cta: { type: 'external', url: '/careers', label: 'Careers at SILA Properties', style: 'link' },
  },
  source: 'manual',
  items: ['Proactiveness', 'Honesty', 'Relationships'].map((text) => ({ text })),
  columns: 2,
  rows: 2,
  size: 'b22',
  section: { theme: 'burgundy', spacingTop: '160', spacingBottom: '160' },
}

/** Portfolio (reference/v7 pf-d-all): the three kinds of address, large type, under a label. */
export const numberedListLargeSeed: NumberedListBlock = {
  blockType: 'numberedList',
  header: { layout: 'wide', label: 'Our portfolio' },
  source: 'manual',
  items: ['City Residences', 'Second Homes', 'Grade A Workplaces'].map((text) => ({ text })),
  columns: 2,
  rows: 2,
  size: 't40',
  section: { spacingTop: '160', spacingBottom: 'none' },
}
