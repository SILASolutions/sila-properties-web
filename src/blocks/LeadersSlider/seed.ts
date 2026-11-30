import type { LeadersSliderBlock } from '@/payload-types'

/** People, "The Properties team" (reference/v7 d-people-1), from People. */
export const leadersSliderSeed: LeadersSliderBlock = {
  blockType: 'leadersSlider',
  header: {
    layout: 'split',
    label: 'The Properties team',
    title: 'THE PEOPLE BEHIND EVERY ADDRESS.',
    lede: 'Architects, engineers, strategists and sales leaders who bring each SILA address from first sketch to handover.',
  },
  section: { spacingTop: '150', spacingBottom: '150' },
}
