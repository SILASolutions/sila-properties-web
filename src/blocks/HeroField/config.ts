import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/** Halftone patterns from the reference's field (0–3). */
export const PATTERN_OPTIONS = [
  { label: 'Pattern 1', value: '0' },
  { label: 'Pattern 2', value: '1' },
  { label: 'Pattern 3', value: '2' },
  { label: 'Pattern 4', value: '3' },
]

/**
 * The inner-page hero (BLUEPRINT §6.4, block 1): a label, an optional division mark, a short
 * line top right and the title in lines, over the animated halftone pattern.
 */
export const HeroFieldBlock: Block = {
  slug: 'heroField',
  interfaceName: 'HeroFieldBlock',
  labels: { singular: 'Hero with pattern', plural: 'Heroes with pattern' },
  admin: { group: 'Heroes' },
  fields: [
    blockIntro(
      'A page’s opening: a label, a large title set in lines and a halftone pattern, for the top of inner pages.',
    ),
    {
      name: 'label',
      type: 'text',
      localized: true,
      admin: { description: 'e.g. "Services · Facilities".' },
    },
    {
      name: 'sub',
      type: 'text',
      localized: true,
      admin: { description: 'The short line at the top right.' },
    },
    {
      name: 'title',
      type: 'textarea',
      localized: true,
      required: true,
      admin: { description: 'In capitals. Each line here is a line of the title.' },
    },
    {
      name: 'division',
      type: 'relationship',
      relationTo: 'divisions',
      admin: {
        description:
          'Shows this division’s logo as the headline. The title is then what search engines and screen readers read.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'pattern',
          type: 'select',
          defaultValue: '0',
          options: PATTERN_OPTIONS,
          admin: { width: '34%' },
        },
        {
          name: 'wide',
          type: 'checkbox',
          label: 'Wider title (long lines)',
          admin: { width: '33%' },
        },
        {
          name: 'smallOnPhones',
          type: 'checkbox',
          label: 'Smaller title on phones',
          admin: { width: '33%' },
        },
      ],
    },
    sectionSettingsWith({ theme: 'ink', spacingTop: 'none', spacingBottom: 'none' }),
  ],
}
