import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * Articles, case studies, press and reports as cards (BLUEPRINT §6.4, block 31; M10): optionally
 * one division's, with type tabs (on /insights) and featured cards first. With nothing to show and
 * no line for that, it shows nothing at all, so a division page gains its case studies only once
 * there are some.
 */
export const InsightsGridBlock: Block = {
  slug: 'insightsGrid',
  interfaceName: 'InsightsGridBlock',
  labels: { singular: 'Insights grid', plural: 'Insights grids' },
  admin: { group: 'Collections' },
  fields: [
    blockIntro('Articles, case studies, press and reports as cards, from Insights.'),
    blockHeader('stacked'),
    {
      type: 'row',
      fields: [
        {
          name: 'type',
          type: 'select',
          defaultValue: 'all',
          options: [
            { label: 'All', value: 'all' },
            { label: 'Articles', value: 'article' },
            { label: 'Case studies', value: 'case-study' },
            { label: 'Press', value: 'press' },
            { label: 'Reports', value: 'report' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'limit',
          type: 'number',
          min: 1,
          max: 24,
          defaultValue: 6,
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'division',
          type: 'relationship',
          relationTo: 'divisions',
          admin: { width: '50%', description: 'Only insights about this division. Empty: all.' },
        },
        {
          name: 'tabs',
          type: 'checkbox',
          label: 'Type tabs',
          defaultValue: false,
          admin: { width: '50%', description: 'All, Articles, Case studies, Press, Reports.' },
        },
      ],
    },
    {
      name: 'emptyText',
      type: 'text',
      localized: true,
      admin: { description: 'Shown when there is nothing to list. Empty: the block hides.' },
    },
    sectionSettingsWith({ spacingTop: '150', spacingBottom: '150' }),
  ],
}
