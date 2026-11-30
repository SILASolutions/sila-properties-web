import type { FoundersBlock } from '@/payload-types'

/** People, "The founders" (reference/v7 d-people-1); the cards come from People. */
export const foundersSeed: FoundersBlock = {
  blockType: 'founders',
  header: { layout: 'stacked', title: 'THE FOUNDERS' },
  group: 'Founders',
  section: { theme: 'burgundy', spacingTop: '160', spacingBottom: '160' },
}
