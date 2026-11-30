import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { figureFields } from '@/payload/fields/figure'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/** "SILA in numbers" (BLUEPRINT §6.4, block 11): figures from Stats in titled groups. */
export const StatGroupsBlock: Block = {
  slug: 'statGroups',
  interfaceName: 'StatGroupsBlock',
  labels: { singular: 'Stat groups', plural: 'Stat groups' },
  admin: { group: 'Numbers' },
  fields: [
    blockIntro('Figures from Stats in titled groups, like Scale and People.'),
    {
      name: 'label',
      type: 'text',
      localized: true,
      admin: { description: 'e.g. "SILA in numbers".' },
    },
    {
      name: 'groups',
      type: 'array',
      minRows: 1,
      maxRows: 4,
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'figures', type: 'array', minRows: 1, maxRows: 6, fields: figureFields() },
      ],
    },
    sectionSettingsWith({ spacingTop: '160', spacingBottom: 'none' }),
  ],
}
