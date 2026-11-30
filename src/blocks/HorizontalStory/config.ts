import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

import { STORY_PANELS } from './panels'

/**
 * The home page's sideways story (BLUEPRINT §6.4, block 4; the reference's direction C): panels
 * side by side, stepped through one at a time, stacked on phones. Pick and order the panels.
 */
export const HorizontalStoryBlock: Block = {
  slug: 'horizontalStory',
  dbName: 'hstory',
  interfaceName: 'HorizontalStoryBlock',
  labels: { singular: 'Horizontal story', plural: 'Horizontal stories' },
  admin: { group: 'Heroes' },
  fields: [
    blockIntro(
      'Panels that scroll sideways, as on the home page: an intro, photos, statements, figures, divisions, sectors, clients and contact.',
    ),
    {
      name: 'label',
      type: 'text',
      localized: true,
      admin: { description: 'Names the story for screen readers, e.g. "Home".' },
    },
    { name: 'panels', type: 'blocks', minRows: 1, blocks: STORY_PANELS },
    sectionSettingsWith({ spacingTop: 'none', spacingBottom: 'none' }),
  ],
}
