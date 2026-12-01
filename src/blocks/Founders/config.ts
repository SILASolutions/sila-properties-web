import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * The founders (docs/DESIGN_INVENTORY.md, People 2): the title, then a large card each from
 * People: the photo, the name, the role in Fired Clay, a line, and Read bio, which lays the
 * biography over the photo.
 */
export const FoundersBlock: Block = {
  slug: 'founders',
  interfaceName: 'FoundersBlock',
  labels: { singular: 'Founders', plural: 'Founders' },
  admin: { group: 'Collections' },
  fields: [
    blockIntro('The founders, each on a large card whose biography opens over the photo.'),
    blockHeader('stacked'),
    {
      name: 'group',
      type: 'text',
      localized: true,
      defaultValue: 'Founders',
      admin: { description: 'The People group to show, in their order.' },
    },
    sectionSettingsWith({ theme: 'burgundy' }),
  ],
}
