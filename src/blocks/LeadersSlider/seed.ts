import type { LeadersSliderBlock } from '@/payload-types'

/** About, the leadership team (from People). */
export const leadersSliderSeed: LeadersSliderBlock = {
  blockType: 'leadersSlider',
  header: {
    layout: 'split',
    label: 'Leadership team',
    title: 'THE MINDS BEHIND SILA.',
    lede: 'SILA Solutions is led by a team that combines deep operational experience with a shared commitment to the people and clients we serve.',
  },
  section: { spacingTop: '150', spacingBottom: '150' },
}
