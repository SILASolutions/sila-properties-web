import type { SplitBlock } from '@/payload-types'

import { imagePairSeed, photoStripSeed } from '../ImagePair/seed'

/** About, "Who we are": the lede, four paragraphs and the image pair. */
export const splitSeed: SplitBlock = {
  blockType: 'split',
  header: {
    layout: 'split',
    label: 'Who we are',
    title: 'INTEGRATED REAL ESTATE SERVICES.',
    lede: 'SILA is a Business Services and Real Estate Development platform, founded by brothers Rushabh and Sahil Vora in 2010.',
    body: [
      'SILA Solutions provides Integrated Facility Management, Real Estate Advisory, Food Services and Material Handling Equipment solutions.',
      'SILA Solutions brings together people, technology, data and operational expertise to help real estate assets deliver long-term, measurable value. Across its service lines, SILA supports every stage of an asset’s lifecycle, from design through to day-to-day operations.',
      'With experience spanning over {{stat:sqft-words}} sq. ft. of real estate and millions of customer touchpoints, SILA combines deep operational expertise with data-driven insights to improve service delivery, enhance efficiency and inform better decision-making.',
      'Built on a strong operational foundation since 2010, SILA Solutions is a mature, scalable platform with the infrastructure, industry experience and proven capabilities to serve complex requirements across sectors. From offices and industrial plants to warehouses, data centres, hospitals, campuses and residential communities, our trained, certified and empowered teams simplify complexity and drive operational excellence.',
    ].join('\n\n'),
  },
  pictures: 'pair',
  images: imagePairSeed.images,
  section: { spacingTop: '150', spacingBottom: 'none' },
}

/** Home direction A, "Who we are": lede, a link to About and the photo strip. */
export const splitStripSeed: SplitBlock = {
  blockType: 'split',
  header: {
    layout: 'split',
    label: 'Who we are',
    title: 'KEEPING YOU AHEAD.',
    lede: 'SILA Solutions plans, runs and improves real estate across India. Through four divisions, Integrated Facility Management, Real Estate Advisory, Material Handling Equipment Solutions and Food Services, we cover an asset from its first plan to its daily operation.',
    cta: { type: 'external', url: '/about', label: 'About SILA', style: 'arrow' },
  },
  pictures: 'strip',
  images: photoStripSeed.images,
  section: { spacingTop: '150', spacingBottom: 'none' },
}
