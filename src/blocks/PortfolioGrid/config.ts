import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * The Portfolio (docs/DESIGN_INVENTORY.md, Portfolio 2): under a rule, tabs for all projects and
 * each category with its count, then a card per project from Projects in their order: the photo
 * (or the lattice with "Render to follow"), the kicker, the name and the tagline.
 */
export const PortfolioGridBlock: Block = {
  slug: 'portfolioGrid',
  interfaceName: 'PortfolioGridBlock',
  labels: { singular: 'Portfolio grid', plural: 'Portfolio grids' },
  admin: { group: 'Collections' },
  fields: [
    blockIntro('Every project as a card, with tabs to show one category at a time.'),
    {
      name: 'tabs',
      type: 'checkbox',
      defaultValue: true,
      label: 'Show the category tabs',
    },
    sectionSettingsWith({ spacingTop: '80' }),
  ],
}
