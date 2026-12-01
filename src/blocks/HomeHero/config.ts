import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { ctaField } from '@/payload/fields/cta'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * The home page's opening (docs/DESIGN_INVENTORY.md, Home 1): a full-bleed photograph fading to
 * Burgundy, the label, the title in lines, the gradient line, the sub-label, a lede, two buttons
 * and the photo's caption at the bottom right.
 */
export const HomeHeroBlock: Block = {
  slug: 'homeHero',
  interfaceName: 'HomeHeroBlock',
  labels: { singular: 'Home hero', plural: 'Home heroes' },
  admin: { group: 'Heroes' },
  fields: [
    blockIntro(
      'The home page’s opening: a full-bleed photograph with the title, a short line and two buttons.',
    ),
    {
      name: 'label',
      type: 'text',
      localized: true,
      admin: { description: 'The small line above the title.' },
    },
    {
      name: 'title',
      type: 'textarea',
      localized: true,
      required: true,
      admin: { description: 'In capitals. Each line here is a line of the title.' },
    },
    {
      name: 'sub',
      type: 'text',
      localized: true,
      admin: { description: 'The small capitals in Fired Clay under the gradient line.' },
    },
    { name: 'lede', type: 'textarea', localized: true },
    {
      name: 'ctas',
      type: 'array',
      maxRows: 2,
      labels: { singular: 'Button', plural: 'Buttons' },
      fields: [ctaField('cta', { defaultStyle: 'outline' })],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
          admin: { width: '50%' },
        },
        {
          name: 'mobileImage',
          type: 'upload',
          relationTo: 'media',
          admin: { width: '50%', description: 'A portrait crop for phones (optional).' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'caption',
          type: 'text',
          localized: true,
          admin: { width: '50%', description: 'e.g. "30 Little Gibbs, Malabar Hill".' },
        },
        {
          name: 'captionNote',
          type: 'text',
          localized: true,
          admin: { width: '50%', description: 'e.g. "Artist’s impression".' },
        },
      ],
    },
    sectionSettingsWith({ theme: 'burgundy', spacingTop: 'none', spacingBottom: 'none' }),
  ],
}
