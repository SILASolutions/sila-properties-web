import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { ctaField } from '@/payload/fields/cta'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * An inner page's opening (docs/DESIGN_INVENTORY.md: About, People, Portfolio, Careers,
 * Contact): the breadcrumb, the label, the title in lines (d128) with its sub-label, the copy and
 * buttons at x 1180 level with the sub-label's foot, and an optional wide photo.
 */
export const PageHeroBlock: Block = {
  slug: 'pageHero',
  interfaceName: 'PageHeroBlock',
  labels: { singular: 'Page hero', plural: 'Page heroes' },
  admin: { group: 'Heroes' },
  fields: [
    blockIntro(
      'An inner page’s opening: the breadcrumb, a large title, its copy and buttons, and an optional wide photo.',
    ),
    {
      name: 'crumb',
      type: 'text',
      localized: true,
      admin: { description: 'The page’s name in the breadcrumb, after Home, e.g. "About".' },
    },
    { name: 'label', type: 'text', localized: true },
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
      admin: { description: 'The small capitals under the title.' },
    },
    {
      name: 'line',
      type: 'checkbox',
      defaultValue: false,
      label: 'A gradient line under the title (as People’s)',
    },
    {
      name: 'lede',
      type: 'textarea',
      localized: true,
      admin: { description: 'Larger copy (lead24), as Careers’; the body below it is t18.' },
    },
    { name: 'body', type: 'textarea', localized: true },
    {
      name: 'copyAt',
      type: 'number',
      min: 600,
      max: 1500,
      admin: {
        description:
          'Where the copy starts, in frame px from the left (the design: 1180; Portfolio 1240).',
      },
    },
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
        { name: 'image', type: 'upload', relationTo: 'media', admin: { width: '50%' } },
        {
          name: 'imageHeight',
          type: 'number',
          min: 200,
          max: 1200,
          admin: { width: '50%', description: 'The photo’s height in frame px (the design: 636).' },
        },
      ],
    },
    sectionSettingsWith({ spacingTop: 'none', spacingBottom: '120' }),
  ],
}
