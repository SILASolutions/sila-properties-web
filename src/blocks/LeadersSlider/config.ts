import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * The leadership slider, from People (BLUEPRINT §6.4, block 28): five in view, arrows, drag and
 * a progress bar. People without a portrait show the "portrait to come" placeholder.
 */
export const LeadersSliderBlock: Block = {
  slug: 'leadersSlider',
  interfaceName: 'LeadersSliderBlock',
  labels: { singular: 'Leaders slider', plural: 'Leaders sliders' },
  admin: { group: 'Collections' },
  fields: [
    blockIntro('Leaders’ portraits in a sliding row, from People.'),
    blockHeader('split'),
    {
      name: 'group',
      type: 'text',
      localized: true,
      admin: { description: 'Only people in this group, e.g. "Leadership". Empty: everyone.' },
    },
    sectionSettingsWith({ spacingTop: '160', spacingBottom: '160' }),
  ],
}
