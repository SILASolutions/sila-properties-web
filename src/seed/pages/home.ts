import { heroSitesGridSeed } from '@/blocks/HeroSitesGrid/seed'
import { horizontalStorySeed } from '@/blocks/HorizontalStory/seed'

import { enquiry, type PageSeed, PROPOSAL } from './parts'

/**
 * Home (ADR-0001): direction A's hero, then the story's panels p2–p8 (p1 is a second "FURTHER
 * TOGETHER" hero). On desktop the story's contact panel ends the page, as in the reference; on
 * phones the panels stack and the enquiry band and the footer follow.
 */
export const homePage: PageSeed = {
  slug: 'home',
  title: 'Home',
  metaTitle: 'Further Together',
  description:
    'Integrated facility management, real estate advisory, material handling equipment and food services across India, in one partner.',
  hideFooterOnDesktop: true,
  // The story already runs sideways; a page's track can't hold another (ADR-0021).
  sideways: false,
  layout: [
    heroSitesGridSeed,
    { ...horizontalStorySeed, panels: (horizontalStorySeed.panels ?? []).slice(1) },
    enquiry({ body: PROPOSAL, buttonLabel: 'Request a Proposal', hideOn: 'desktop' }),
  ],
}
