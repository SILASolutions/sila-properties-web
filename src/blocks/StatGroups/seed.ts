import type { StatGroupsBlock } from '@/payload-types'
import { statDoc } from '@/seed/stats'

const figures = (...keys: string[]) => keys.map((key) => ({ stat: statDoc(key) }))

/** Home, "At a glance", and About, "SILA Group" (reference/v7), as two groups. */
export const statGroupsSeed: StatGroupsBlock = {
  blockType: 'statGroups',
  label: 'At a glance',
  groups: [
    { title: 'SILA Properties', figures: figures('gdv', 'area', 'projects') },
    {
      title: 'SILA Group',
      figures: figures('group-sqft', 'group-cities', 'group-professionals', 'group-deals'),
    },
  ],
  section: { spacingTop: '150', spacingBottom: 'none' },
}
