import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/** "Grow with SILA" (BLUEPRINT §6.4, block 37): a dark split band with one button to apply. */
export const CareersBandBlock: Block = {
  slug: 'careersBand',
  interfaceName: 'CareersBandBlock',
  labels: { singular: 'Careers band', plural: 'Careers bands' },
  admin: { group: 'Conversion' },
  fields: [
    blockIntro('A dark band that invites people to apply, with one button.'),
    blockHeader('split'),
    sectionSettingsWith({ theme: 'burgundy', spacingTop: 'none', spacingBottom: 'none' }),
  ],
}
