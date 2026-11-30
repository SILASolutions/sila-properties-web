import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { ctaField } from '@/payload/fields/cta'
import { sectionSettingsWith } from '@/payload/fields/section-settings'
import { mediaField } from '@/payload/fields/stat-ref'

/**
 * The people mosaic hero (BLUEPRINT §6.4, block 3; the reference's `hb-hero`): SILA people in
 * square tiles with a few solid squares, and the headline set into the grid.
 */
export const HeroMosaicBlock: Block = {
  slug: 'heroMosaic',
  interfaceName: 'HeroMosaicBlock',
  labels: { singular: 'Hero with people mosaic', plural: 'Heroes with people mosaic' },
  admin: { group: 'Heroes' },
  fields: [
    blockIntro(
      'An opening with a mosaic of people’s photos and solid squares, a headline and a button.',
    ),
    { name: 'tagline', type: 'text', localized: true, required: true },
    {
      name: 'title',
      type: 'textarea',
      localized: true,
      required: true,
      admin: { description: 'In capitals. A line break starts a new line.' },
    },
    ctaField('cta', { required: false, defaultStyle: 'light' }),
    {
      name: 'tiles',
      type: 'array',
      minRows: 1,
      maxRows: 24,
      labels: { singular: 'Photo', plural: 'Photos' },
      admin: { description: 'Fills the photo squares in order, repeating when there are fewer.' },
      fields: [mediaField('image')],
    },
    sectionSettingsWith({ theme: 'ink', spacingTop: 'none', spacingBottom: 'none' }),
  ],
}
