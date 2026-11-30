import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { figureFields } from '@/payload/fields/figure'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

import { PATTERN_OPTIONS } from '../HeroField/config'

/**
 * Figures in columns (BLUEPRINT §6.4, block 12; FFS in numbers, MHE results): each from Stats,
 * optionally with a meter, on a band that can carry the pattern field.
 */
export const FigureGridBlock: Block = {
  slug: 'figureGrid',
  interfaceName: 'FigureGridBlock',
  labels: { singular: 'Figure grid', plural: 'Figure grids' },
  admin: { group: 'Numbers' },
  fields: [
    blockIntro(
      'A grid of figures, from Stats or typed in, each with a label and an optional meter.',
    ),
    blockHeader('stacked'),
    {
      type: 'row',
      fields: [
        {
          name: 'columns',
          type: 'number',
          min: 1,
          max: 4,
          defaultValue: 3,
          admin: { width: '25%' },
        },
        {
          name: 'size',
          type: 'select',
          defaultValue: 'f96',
          options: [
            { label: 'Largest (120)', value: 'f120' },
            { label: 'Large (104)', value: 'f104' },
            { label: 'Medium (96)', value: 'f96' },
            { label: 'Small (64)', value: 'f64' },
          ],
          admin: { width: '25%' },
        },
        {
          name: 'smallOnPhones',
          type: 'checkbox',
          label: 'Smaller figures on phones',
          admin: { width: '25%' },
        },
        {
          name: 'pattern',
          type: 'select',
          defaultValue: 'none',
          options: [{ label: 'No pattern', value: 'none' }, ...PATTERN_OPTIONS],
          admin: { width: '25%', description: 'The halftone field behind the figures.' },
        },
      ],
    },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      maxRows: 12,
      fields: [
        // Years stay plain text (CLAUDE.md content rule 2), as Home's "2019".
        ...figureFields({ plainValue: true }),
        {
          name: 'compact',
          type: 'checkbox',
          label: 'Long figure (e.g. a range): one size smaller',
        },
        {
          name: 'meter',
          type: 'group',
          fields: [
            { name: 'show', type: 'checkbox', label: 'Show a meter under the label' },
            {
              type: 'row',
              admin: { condition: (_, siblingData) => Boolean(siblingData?.show) },
              fields: [
                {
                  name: 'value',
                  type: 'number',
                  min: 0,
                  max: 100,
                  admin: { width: '50%', description: 'Fill, in %.' },
                },
                {
                  name: 'range',
                  type: 'number',
                  min: 0,
                  max: 100,
                  admin: { width: '50%', description: 'Orange extension, in % (for a range).' },
                },
              ],
            },
          ],
        },
      ],
    },
    sectionSettingsWith({ theme: 'burgundy', spacingTop: '160', spacingBottom: '160' }),
  ],
}
