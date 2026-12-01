import type { LeadersSliderBlock } from '@/payload-types'

/** People, "The Properties team" (reference/v7 d-people-1), from People. */
export const leadersSliderSeed: LeadersSliderBlock = {
  blockType: 'leadersSlider',
  header: {
    layout: 'split',
    label: 'The Properties team',
    title: 'THE PEOPLE BEHIND\nEVERY ADDRESS.',
    body: 'Architects, engineers, strategists and sales leaders who bring each SILA address from first sketch to handover.',
  },
  group: 'Properties team',
  section: { theme: 'limestone', spacingTop: '160', spacingBottom: '160' },
}
