import { insightsGridSeed } from '@/blocks/InsightsGrid/seed'
import type { InsightsGridBlock } from '@/payload-types'

import { beforeBand, enquiry, hero, type PageSeed } from './parts'

/**
 * Insights (M10; no reference design, ADR-0001): the hero, then every insight with type tabs and
 * featured ones first, then the enquiry band the reference ends its pages with.
 */
const all: InsightsGridBlock = beforeBand({
  ...insightsGridSeed,
  header: { layout: 'none' },
  type: 'all',
  tabs: true,
  limit: 24,
  emptyText: 'Insights will appear here as they are published.',
})

export const insightsPage: PageSeed = {
  slug: 'insights',
  title: 'Insights',
  description:
    'Articles, case studies, press and reports on facility management, real estate, equipment and food services.',
  layout: [
    hero({
      label: 'Insights',
      sub: 'Articles, case studies, press and reports.',
      title: 'IDEAS FROM\nTHE FIELD.',
      pattern: '0',
    }),
    all,
    enquiry(),
  ],
}
