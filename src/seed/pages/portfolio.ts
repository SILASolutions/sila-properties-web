import type { PageHeroBlock, PortfolioGridBlock } from '@/payload-types'

import { enquiry, type PageSeed } from './parts'

const hero: PageHeroBlock = {
  blockType: 'pageHero',
  crumb: 'Portfolio',
  title: 'OUR PORTFOLIO',
  sub: 'From Malabar Hill to Mhatroli',
  body: 'Our projects span the hills and heritage streets of South Mumbai, the Alibaug coastline and the business district of Lower Parel. Every project carries its own name and character, drawn from its setting and developed by SILA. Together they cover city residences, second homes and Grade A workplaces.',
  copyAt: 1240,
  section: { theme: 'limestone', spacingTop: 'none', spacingBottom: 'none' },
}

const grid: PortfolioGridBlock = {
  blockType: 'portfolioGrid',
  tabs: true,
  section: { theme: 'limestone', spacingTop: '80', spacingBottom: '160' },
}

/** Portfolio (reference/v7 pf-d-*): the hero, the tabs and cards, and the enquiry form. */
export const portfolioPage: PageSeed = {
  slug: 'portfolio',
  title: 'Portfolio',
  description:
    'Six SILA addresses: city residences, second homes and Grade A workplaces, from Malabar Hill to Mhatroli.',
  sideways: false,
  layout: [hero, grid, enquiry()],
}
