import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * The company's milestones, from Milestones, with the sticky year that rolls forward as they
 * pass (BLUEPRINT §6.4, block 27; "A record of progress").
 */
export const TimelineBlock: Block = {
  slug: 'timeline',
  interfaceName: 'TimelineBlock',
  labels: { singular: 'Timeline', plural: 'Timelines' },
  admin: { group: 'Collections' },
  fields: [
    blockIntro('The milestones, from Milestones, with the year rolling as visitors scroll.'),
    blockHeader('split'),
    sectionSettingsWith({ theme: 'burgundy', spacingTop: '160', spacingBottom: '160' }),
  ],
}
