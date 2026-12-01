import type { TimelineBlock } from '@/payload-types'

/** About, "Our journey" (reference/v7 d-about-2): the milestones come from Milestones. */
export const timelineSeed: TimelineBlock = {
  blockType: 'timeline',
  header: {
    layout: 'split',
    label: 'Milestones since 2010',
    title: 'OUR JOURNEY.',
  },
  section: { theme: 'navy', spacingTop: '150', spacingBottom: '150' },
}
