import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

import { picturesFields } from './fields'

/** Two photos on the 12 columns, or a strip of squares (BLUEPRINT §6.4, block 8). */
export const ImagePairBlock: Block = {
  slug: 'pictures',
  interfaceName: 'PicturesBlock',
  labels: { singular: 'Image pair or photo strip', plural: 'Image pairs and photo strips' },
  admin: { group: 'Content' },
  fields: [
    blockIntro('Two photos across the columns, or a strip of square photos.'),
    ...picturesFields({ optional: false }),
    sectionSettingsWith({ spacingBottom: 'none' }),
  ],
}
