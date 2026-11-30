import type { StatGroupsBlock } from '@/payload-types'
import { statDoc } from '@/seed/stats'

const figures = (...keys: string[]) => keys.map((key) => ({ stat: statDoc(key) }))

/** About, "SILA in numbers": the reference's four groups. */
export const statGroupsSeed: StatGroupsBlock = {
  blockType: 'statGroups',
  label: 'SILA in numbers',
  groups: [
    { title: 'Scale', figures: figures('sqft', 'cities', 'sites') },
    { title: 'People', figures: figures('professionals', 'technical-staff', 'mhe-operators') },
    { title: 'Trust', figures: figures('clients', 'retention', 'years') },
    { title: 'Expertise', figures: figures('deals-advised', 'meals') },
  ],
  section: { spacingTop: '150', spacingBottom: 'none' },
}
