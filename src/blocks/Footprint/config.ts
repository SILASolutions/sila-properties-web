import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { figureFields } from '@/payload/fields/figure'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * The SILA footprint (BLUEPRINT §6.4, block 10; home direction A): a headline, a lede and the
 * figures from Stats in four columns, each under a rule.
 */
export const FootprintBlock: Block = {
  slug: 'footprint',
  interfaceName: 'FootprintBlock',
  labels: { singular: 'Footprint', plural: 'Footprints' },
  admin: { group: 'Numbers' },
  fields: [
    blockIntro('A headline and copy beside the company’s headline figures, which come from Stats.'),
    blockHeader('wide'),
    { name: 'figures', type: 'array', minRows: 1, maxRows: 12, fields: figureFields() },
    sectionSettingsWith({ theme: 'ink', spacingTop: '150', spacingBottom: '150' }),
  ],
}
