import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/** Projects with filters and the square-grid India map (BLUEPRINT §6.4, block 30). Completed in M11; until then it lists the projects. */
export const ProjectDirectoryBlock: Block = {
  slug: 'projectDirectory',
  interfaceName: 'ProjectDirectoryBlock',
  labels: { singular: 'Project directory', plural: 'Project directories' },
  admin: { group: 'Collections' },
  fields: [
    blockIntro('Projects, from Projects, with filters and a map of India.'),
    blockHeader('split'),
    {
      name: 'filters',
      type: 'group',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'sector', type: 'checkbox', defaultValue: true, admin: { width: '33%' } },
            { name: 'city', type: 'checkbox', defaultValue: true, admin: { width: '33%' } },
            { name: 'division', type: 'checkbox', defaultValue: true, admin: { width: '34%' } },
          ],
        },
      ],
    },
    { name: 'showMap', type: 'checkbox', defaultValue: true, label: 'Show the square-grid map' },
    {
      name: 'emptyText',
      type: 'text',
      localized: true,
      admin: { description: 'Shown when there is nothing to list.' },
    },
    sectionSettingsWith({ spacingTop: '150', spacingBottom: '150' }),
  ],
}
