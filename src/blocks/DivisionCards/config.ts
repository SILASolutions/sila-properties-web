import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * A tile-mosaic card per division, from Divisions (BLUEPRINT §6.4, block 26; home direction A).
 * Each card's image, mark, line and link label are edited on the division.
 */
export const DivisionCardsBlock: Block = {
  slug: 'divisionCards',
  interfaceName: 'DivisionCardsBlock',
  labels: { singular: 'Division cards', plural: 'Division cards' },
  admin: { group: 'Collections' },
  fields: [
    blockIntro('A card for each division, from Divisions, with photos that appear tile by tile.'),
    blockHeader('wide'),
    sectionSettingsWith({ spacingTop: '150', spacingBottom: 'none' }),
  ],
}
