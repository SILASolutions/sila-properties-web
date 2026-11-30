import { contactBlockSeed } from '@/blocks/ContactBlock/seed'

import { hero, type PageSeed } from './parts'

/** Contact: the office, the enquiry form and the careers note (no enquiry band). */
export const contactPage: PageSeed = {
  slug: 'contact',
  title: 'Contact',
  description: 'Talk to SILA about your site, asset or portfolio, or about joining the team.',
  layout: [
    hero({
      label: 'Contact',
      sub: 'Let’s move further, together.',
      title: 'CONTACT US.',
      pattern: '3',
    }),
    contactBlockSeed,
  ],
}
