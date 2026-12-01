import type { CareersBandBlock } from '@/payload-types'

/** Careers (reference/v7 d-careers-1), "How we work": the button opening the values. */
export const careersBandSeed: CareersBandBlock = {
  blockType: 'careersBand',
  header: {
    layout: 'split',
    label: 'Right conduct, in practice',
    title: 'HOW WE WORK.',
    lede: 'Our name comes from Śīla, meaning right conduct. Three values guide how we work with each other and with everyone we build for: proactiveness, honesty and relationships.',
    cta: {
      type: 'external',
      url: '/about',
      label: 'Read about our values',
      style: 'outline',
    },
  },
  section: { theme: 'burgundy', spacingTop: 'none', spacingBottom: 'none' },
}
