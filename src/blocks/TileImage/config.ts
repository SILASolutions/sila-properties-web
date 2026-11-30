import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'
import { mediaField } from '@/payload/fields/stat-ref'

/**
 * A full-width photo built from square tiles that dissolve into the halftone grid at one edge
 * (BLUEPRINT §6.4, block 7; the reference's `.tm.imgb` under division heroes). The crop
 * follows the image's focal point, set in Media.
 */
export const TileImageBlock: Block = {
  slug: 'tileImage',
  interfaceName: 'TileImageBlock',
  labels: { singular: 'Tile image', plural: 'Tile images' },
  admin: { group: 'Content' },
  fields: [
    blockIntro('One photo that appears tile by tile, set against the left, right or bottom edge.'),
    mediaField('image'),
    {
      ...mediaField('mobileImage', { required: false }),
      admin: { description: 'Optional: a different crop for phones.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'edge',
          type: 'select',
          defaultValue: 'r',
          options: [
            { label: 'Dissolves to the right', value: 'r' },
            { label: 'Dissolves to the left', value: 'l' },
            { label: 'Dissolves at the bottom', value: 'b' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'columns',
          type: 'number',
          min: 6,
          max: 48,
          admin: { width: '50%', description: 'Tiles across. Empty: the design’s default.' },
        },
      ],
    },
    sectionSettingsWith({ spacingTop: 'none', spacingBottom: 'none' }),
  ],
}
