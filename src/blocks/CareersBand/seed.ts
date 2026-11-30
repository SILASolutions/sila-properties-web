import type { CareersBandBlock } from '@/payload-types'

/** People: grow with SILA, the button opening the careers page (M9). */
export const careersBandSeed: CareersBandBlock = {
  blockType: 'careersBand',
  header: {
    layout: 'split',
    label: 'Careers',
    title: 'GROW WITH SILA.',
    lede: 'Join a team that is trained, valued and trusted to make places work better every day.',
    cta: {
      type: 'external',
      url: '/careers',
      label: 'Join Our Team',
      style: 'light',
    },
  },
  section: { theme: 'ink', spacingTop: 'none', spacingBottom: 'none' },
}
