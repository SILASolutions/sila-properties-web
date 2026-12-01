import type { SplitBlock } from '@/payload-types'

import { imagePairSeed, photoStripSeed } from '../ImagePair/seed'

/** About, "Our story" (reference/v7 d-about-1): the lede, the story and the image pair. */
export const splitSeed: SplitBlock = {
  blockType: 'split',
  header: {
    layout: 'split',
    label: 'Our story',
    title: 'SIXTEEN YEARS\nIN THE MAKING',
    lede: 'Most real estate is judged at launch. Its true test comes later, in how well it serves its residents and occupiers every day.',
    body: [
      'SILA has worked on that side of the equation since 2010, keeping offices, homes and campuses across India performing around the clock.',
      'It shows us what most developers overlook: where layouts fail, which materials endure and what occupiers value once the show flat has closed.',
      'In 2019 we launched SILA Properties to bring that view to the start of the process, before ground is broken.',
    ].join('\n\n'),
  },
  pictures: 'pair',
  images: imagePairSeed.images,
  section: { spacingTop: '160', spacingBottom: 'none' },
}

/** Home, "The SILA difference" (reference/v7 d-home-2): lede, a link and the photo strip. */
export const splitStripSeed: SplitBlock = {
  blockType: 'split',
  header: {
    layout: 'split',
    label: 'The SILA difference',
    title: 'DESIGNED BY THOSE\nWHO MANAGE\nBUILDINGS',
    lede: 'Our facility teams sit at the design table from the first drawing, so every SILA project works for decades after handover.',
    cta: { type: 'external', url: '/about', label: 'See how we build', style: 'link' },
  },
  pictures: 'strip',
  images: photoStripSeed.images,
  section: { spacingTop: '160', spacingBottom: 'none' },
}
