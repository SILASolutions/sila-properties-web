import type { ValuesBlock } from '@/payload-types'

/** About: the three values of Śīla. */
export const valuesSeed: ValuesBlock = {
  blockType: 'values',
  header: {
    layout: 'split',
    label: 'The core of SILA',
    title: 'A SHARED CODE OF CONDUCT.',
    lede: 'In Sanskrit and Pali, Śīla means right conduct, defined by SILA as integrity in thought, word and deed. Today, it lives through three shared values.',
  },
  items: [
    {
      title: 'Proactiveness',
      text: 'We stay a step ahead, turning foresight into dependable action.',
      diagram: 'Discovery',
    },
    {
      title: 'Honesty',
      text: 'We stay accountable, honouring every commitment we make.',
      diagram: 'Trust',
    },
    {
      title: 'Relationships',
      text: 'We earn trust site by site, building partnerships defined by loyalty and shared success.',
      diagram: 'Collaboration',
    },
  ],
  section: { spacingTop: '150', spacingBottom: 'none' },
}
