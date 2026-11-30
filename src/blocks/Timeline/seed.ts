import type { TimelineBlock } from '@/payload-types'

/** About, "Our journey": on navy (the milestones come from Milestones). */
export const timelineSeed: TimelineBlock = {
  blockType: 'timeline',
  header: {
    layout: 'split',
    label: 'Our journey',
    title: 'A RECORD OF PROGRESS.',
    lede: '{{stat:years-caps}} YEARS, ONE STANDARD.',
    body: 'Since 2010, SILA has grown from a Mumbai facility management company into a national services platform, backed by leading global and Indian investors.',
  },
  section: { theme: 'navy', spacingTop: '150', spacingBottom: '150' },
}
