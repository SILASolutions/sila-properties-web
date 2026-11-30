import { contactBlockSeed } from '@/blocks/ContactBlock/seed'

import { hero, type PageSeed } from './parts'

/** Contact (reference/v7 d-contact-1): the office and the visit request form. */
export const contactPage: PageSeed = {
  slug: 'contact',
  title: 'Contact',
  description:
    'We welcome conversations with homeowners, investors, landowners and partners who share our long view.',
  sideways: false,
  layout: [
    hero({
      label: 'Book a visit',
      sub: 'We look forward to welcoming you.',
      title: 'YOUR STORY\nSTARTS HERE',
      pattern: '3',
    }),
    contactBlockSeed,
  ],
}
