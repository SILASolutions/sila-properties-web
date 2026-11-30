import type { FootprintBlock } from '@/payload-types'
import { statDoc } from '@/seed/stats'

/** Home direction A: the footprint band on ink. */
export const footprintSeed: FootprintBlock = {
  blockType: 'footprint',
  header: {
    layout: 'wide',
    label: 'The SILA footprint',
    title: 'ONE OF INDIA’S LEADING INTEGRATED SERVICES PLATFORMS.',
    lede: 'Every figure below reflects the trust our clients place in us, and the scale we continue to build across India.',
  },
  figures: [
    { stat: statDoc('sqft'), label: 'Sq. Ft. Under Management' },
    { stat: statDoc('cities') },
    { stat: statDoc('sites') },
    { stat: statDoc('professionals') },
    { stat: statDoc('clients') },
    { stat: statDoc('retention') },
    { stat: statDoc('years'), label: 'Years of Operation' },
  ],
  section: { theme: 'ink', spacingTop: '150', spacingBottom: '150' },
}
