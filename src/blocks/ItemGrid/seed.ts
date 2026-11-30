import type { ItemGridBlock } from '@/payload-types'
import { refImage } from '@/seed/images'

/** About, "Our approach" (reference/v7 d-about-3): the four stages under a caption. */
export const itemGridSeed: ItemGridBlock = {
  blockType: 'itemGrid',
  header: { layout: 'caption', label: 'An operator’s discipline, in four stages' },
  columns: 4,
  items: [
    [
      'Site Selection',
      'We acquire land in micro-markets we understand in depth, where the quality of the location and the strength of demand align.',
    ],
    [
      'Design for Operation',
      'We bring architects, engineers and operators together at the outset, so every layout, material and system is specified for daily use.',
    ],
    [
      'Specialist Delivery',
      'We appoint leading contractors and consultants on the strength of their delivery record.',
    ],
    [
      'Beyond Handover',
      'We hand over buildings that are straightforward to maintain, with complete documentation and systems planned for long-term upkeep.',
    ],
  ].map(([title, text]) => ({ title, text })),
  section: { spacingTop: '120', spacingBottom: '160' },
}

/** Careers, "Why SILA" (reference/v7 d-careers-1): three reasons with photos under a heading. */
export const itemGridPhotosSeed: ItemGridBlock = {
  blockType: 'itemGrid',
  header: {
    layout: 'split',
    label: 'Three reasons to join us',
    title: 'WHY SILA.',
    compactTitle: true,
    lede: 'We measure our work by how well a building serves people long after it opens.',
  },
  columns: 3,
  photos: true,
  items: [
    {
      title: 'See the whole life of a building',
      text: 'Work alongside the Group’s operating teams, who bring sixteen years of facility experience into every design decision.',
      image: refImage('careers-whole-life', 'A rooftop terrace at dusk'),
    },
    {
      title: 'Work with leading partners',
      text: 'Collaborate from the first sketch with architects, designers and engineers from India and around the world.',
      image: refImage('careers-partners', 'A wood-panelled lobby with a marble reception desk'),
    },
    {
      title: 'Grow with a national platform',
      text: 'Join a Group that manages more than 450 million sq ft of real estate across the country.',
      image: refImage('careers-platform', 'SILA Tower rising over Lower Parel'),
    },
  ],
  section: { spacingTop: '160', spacingBottom: 'none' },
}
