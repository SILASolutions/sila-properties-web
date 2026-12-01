import { thankYouSeed } from '@/blocks/ThankYou/seed'

import type { PageSeed } from './parts'

/** After an enquiry (reference/v7 d-sent-1): the enquiry form sends visitors here. */
export const thankYouPage: PageSeed = {
  slug: 'thank-you',
  title: 'Thank you',
  description: 'Your request is with our team.',
  sideways: false,
  layout: [thankYouSeed],
}
