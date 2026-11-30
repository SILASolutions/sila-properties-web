import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * A ruled row per division, from Divisions (BLUEPRINT §6.4, block 26; the Services page): the
 * mark and name, the division's lines and link, and its photo.
 */
export const ServiceRowsBlock: Block = {
  slug: 'serviceRows',
  interfaceName: 'ServiceRowsBlock',
  labels: { singular: 'Service rows', plural: 'Service rows' },
  admin: { group: 'Collections' },
  fields: [
    blockIntro('A ruled row for each division, from Divisions, with its services, link and photo.'),
    blockHeader('split'),
    sectionSettingsWith({ spacingTop: '150', spacingBottom: '150' }),
  ],
}
