import type { CTABandBlock } from '@/payload-types'

/** Integrated Facility Management: the closing band. */
export const ctaBandSeed: CTABandBlock = {
  blockType: 'ctaBand',
  headline: 'Speak to our Integrated Facility Management team about your site.',
  ctas: [{ cta: { type: 'external', url: '/contact', label: 'Enquire Now', style: 'light' } }],
  section: { theme: 'navy', spacingTop: 'none', spacingBottom: 'none' },
}
