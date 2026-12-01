import type { TimelineBlock } from '@/payload-types'

/** About, "Our journey" (reference/v7 d-about-2): the milestones come from Milestones. */
export const timelineSeed: TimelineBlock = {
  blockType: 'timeline',
  header: {
    layout: 'split',
    title: 'OUR JOURNEY',
    sub: 'Milestones since 2010',
  },
  section: { theme: 'burgundy', spacingTop: '160', spacingBottom: '160' },
}
