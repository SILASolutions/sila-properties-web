import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

import { picturesFields } from '../ImagePair/fields'

/**
 * Label and headline on the left, lede, body and a call to action on the right, with an
 * optional image pair or photo strip below (BLUEPRINT §6.4, block 5; the reference's "Who we
 * are"). Diagrams below a split are their own blocks, with the same heading.
 */
export const SplitBlock: Block = {
  slug: 'split',
  interfaceName: 'SplitBlock',
  labels: { singular: 'Split', plural: 'Splits' },
  admin: { group: 'Content' },
  fields: [
    blockIntro('A heading on one side and its copy on the other, with an optional button.'),
    blockHeader('split'),
    ...picturesFields({ optional: true }),
    sectionSettingsWith({ spacingBottom: 'none' }),
  ],
}
