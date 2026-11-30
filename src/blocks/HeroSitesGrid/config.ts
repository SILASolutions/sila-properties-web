import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { ctaField } from '@/payload/fields/cta'
import { sectionSettingsWith } from '@/payload/fields/section-settings'
import { statRef } from '@/payload/fields/stat-ref'

/**
 * Home direction A's hero (BLUEPRINT §6.4, block 2; the reference's `home-c`): squares light up
 * where SILA teams are deployed, a tagline with buttons, the title, and figures from Stats.
 */
export const HeroSitesGridBlock: Block = {
  slug: 'heroSitesGrid',
  interfaceName: 'HeroSitesGridBlock',
  labels: { singular: 'Hero with sites grid', plural: 'Heroes with sites grid' },
  admin: { group: 'Heroes' },
  fields: [
    blockIntro(
      'The home page’s opening: a tagline, buttons, a title and a grid of lit sites across India’s cities.',
    ),
    { name: 'tagline', type: 'textarea', localized: true, required: true },
    {
      name: 'ctas',
      type: 'array',
      maxRows: 2,
      labels: { singular: 'Button', plural: 'Buttons' },
      fields: [ctaField('cta', { defaultStyle: 'light' })],
    },
    {
      name: 'title',
      type: 'textarea',
      localized: true,
      required: true,
      admin: { description: 'In capitals. Each line here is a line of the title.' },
    },
    {
      name: 'figures',
      type: 'array',
      maxRows: 3,
      admin: { description: 'The caption bottom right, e.g. "650+ Cities · 450M+ Sq. Ft. …".' },
      fields: [
        statRef('stat'),
        {
          name: 'label',
          type: 'text',
          localized: true,
          admin: { description: 'Empty: the figure’s own label.' },
        },
      ],
    },
    {
      name: 'cities',
      type: 'array',
      labels: { singular: 'City', plural: 'Cities' },
      admin: {
        description:
          'Where squares light up: position across (x) and down (y) the map from 0 to 1, and how many squares (weight).',
      },
      fields: [
        { name: 'name', type: 'text', localized: true, required: true },
        {
          type: 'row',
          fields: [
            {
              name: 'x',
              type: 'number',
              min: 0,
              max: 1,
              required: true,
              admin: { width: '25%', step: 0.01 },
            },
            {
              name: 'y',
              type: 'number',
              min: 0,
              max: 1,
              required: true,
              admin: { width: '25%', step: 0.01 },
            },
            {
              name: 'weight',
              type: 'number',
              min: 1,
              max: 40,
              required: true,
              admin: { width: '25%' },
            },
            { name: 'accent', type: 'checkbox', label: 'Orange square', admin: { width: '25%' } },
          ],
        },
      ],
    },
    sectionSettingsWith({ theme: 'ink', spacingTop: 'none', spacingBottom: 'none' }),
  ],
}
