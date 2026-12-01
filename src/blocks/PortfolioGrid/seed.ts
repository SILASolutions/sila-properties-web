import type { PortfolioGridBlock } from '@/payload-types'

/** Portfolio, the tabs and cards (reference/v7 pf-d-all); the cards come from Projects. */
export const portfolioGridSeed: PortfolioGridBlock = {
  blockType: 'portfolioGrid',
  tabs: true,
  section: { theme: 'limestone', spacingTop: '80', spacingBottom: '160' },
}
