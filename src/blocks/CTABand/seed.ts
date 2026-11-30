import type { CTABandBlock } from '@/payload-types'

/** People, "Work with us" (reference/v7 d-people-2): the closing band. */
export const ctaBandSeed: CTABandBlock = {
  blockType: 'ctaBand',
  headline:
    'We welcome conversations with landowners, architects, consultants and investors who share our long view.',
  ctas: [
    { cta: { type: 'external', url: '/contact', label: 'Start a conversation', style: 'outline' } },
  ],
  section: { theme: 'burgundy', spacingTop: 'none', spacingBottom: 'none' },
}
