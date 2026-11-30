import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * Clients by sector (BLUEPRINT §6.4, block 29; "A portfolio of excellence"): project groups with
 * a counted square per project, then client names by sector. Each group picks its projects or
 * clients from their collections (M11), so a name or city is changed in one place; the groups,
 * their titles and their order are the editors' (the reference's groups aren't Sectors).
 */
export const ClientGroupsBlock: Block = {
  slug: 'clientGroups',
  // Short, so its nested tables' index names stay under Postgres's 63 characters.
  dbName: 'cgroups',
  interfaceName: 'ClientGroupsBlock',
  labels: { singular: 'Client groups', plural: 'Client groups' },
  admin: { group: 'Collections' },
  fields: [
    blockIntro('Clients grouped by sector, each sector with its count shown in squares.'),
    blockHeader('split'),
    {
      name: 'projectGroups',
      type: 'array',
      labels: { singular: 'Project group', plural: 'Project groups' },
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        {
          name: 'projects',
          type: 'relationship',
          relationTo: 'projects',
          hasMany: true,
          required: true,
          admin: { description: 'In the order shown. Each shows its name and city.' },
        },
      ],
    },
    {
      name: 'nameGroups',
      type: 'array',
      labels: { singular: 'Client name group', plural: 'Client name groups' },
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        {
          name: 'clients',
          type: 'relationship',
          relationTo: 'clients',
          hasMany: true,
          required: true,
          admin: { description: 'In the order shown.' },
        },
      ],
    },
    sectionSettingsWith({ theme: 'ink', spacingTop: '150', spacingBottom: '150' }),
  ],
}
