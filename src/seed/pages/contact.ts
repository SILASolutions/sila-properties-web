import { officeMapSeed } from '@/blocks/OfficeMap/seed'
import type { PageHeroBlock } from '@/payload-types'

import { enquiry, type PageSeed } from './parts'

const hero: PageHeroBlock = {
  blockType: 'pageHero',
  crumb: 'Contact',
  label: 'Contact',
  title: 'YOUR STORY\nSTARTS HERE',
  sub: 'Book a visit',
  body: 'We welcome conversations with homeowners, investors, landowners and partners who share our long view. Whether you are looking for a home, a retreat or a workplace, our team will gladly arrange a private walkthrough and guide you through each step that follows. We look forward to welcoming you.',
  section: { theme: 'burgundy', spacingTop: 'none', spacingBottom: '120' },
}

/** Contact (reference/v7 d-contact-1): the hero, the visit request form and the office. */
export const contactPage: PageSeed = {
  slug: 'contact',
  title: 'Contact',
  description:
    'We welcome conversations with homeowners, investors, landowners and partners who share our long view.',
  sideways: false,
  layout: [hero, enquiry(), officeMapSeed],
}
