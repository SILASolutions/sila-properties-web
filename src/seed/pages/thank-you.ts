import { thankYouSeed } from '@/blocks/ThankYou/seed'

import type { PageSeed } from './parts'

/**
 * After an enquiry (reference/v7 d-sent-1): the enquiry form sends visitors here. A step in the
 * enquiry, not a page to find, so search engines and the sitemap leave it out (ADR-0008).
 */
export const thankYouPage: PageSeed = {
  slug: 'thank-you',
  title: 'Thank you',
  description: 'Your request is with our team.',
  sideways: false,
  noindex: true,
  layout: [thankYouSeed],
}
