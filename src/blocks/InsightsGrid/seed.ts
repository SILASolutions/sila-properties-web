import type { InsightsGridBlock } from '@/payload-types'

/** Insights (an engine module this site keeps switched off; ADR-0001). */
export const insightsGridSeed: InsightsGridBlock = {
  blockType: 'insightsGrid',
  header: { layout: 'stacked', label: 'Insights', title: 'LATEST INSIGHTS.' },
  type: 'all',
  limit: 6,
  emptyText: 'Insights will appear here as they are published.',
  section: { spacingTop: '150', spacingBottom: '150' },
}
