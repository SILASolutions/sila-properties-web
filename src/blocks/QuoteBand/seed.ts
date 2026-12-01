import type { QuoteBandBlock } from '@/payload-types'

/** Home's founder quote (reference/v7 d-home-3, section 7). */
export const quoteBandSeed: QuoteBandBlock = {
  blockType: 'quoteBand',
  label: 'Our founder',
  quote: 'We develop every building as if we’ll be the ones looking after it.',
  attribution: 'Sahil Vora, Founder',
  cta: { label: 'Meet our people', type: 'external', url: '/people', style: 'outline' },
  patternStrip: true,
  section: { theme: 'limestone', spacingTop: '160', spacingBottom: '160' },
}
