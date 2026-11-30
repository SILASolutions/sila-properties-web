import type { ThankYouBlock } from '@/payload-types'

/**
 * The thank-you screen (reference/v7 d-sent-1). "[within one working day]" is the design's
 * placeholder: the owner confirms the promise before launch.
 */
export const thankYouSeed: ThankYouBlock = {
  blockType: 'thankYou',
  title: 'THANK YOU',
  body: 'We have received your request, and a member of our team will be in touch [within one working day] to arrange your visit.',
  ctas: [
    { cta: { label: 'Back to home', type: 'external', url: '/', style: 'outline' } },
    {
      cta: {
        label: 'Explore our addresses',
        type: 'external',
        url: '/portfolio',
        style: 'outline',
      },
    },
  ],
  section: { theme: 'burgundy', spacingTop: 'none', spacingBottom: 'none' },
}
