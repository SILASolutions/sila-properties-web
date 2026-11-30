import type { Block } from 'payload'

import { blockHeader } from '@/payload/fields/block-header'
import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/** Brochures, reports and credentials to download (BLUEPRINT §6.4, block 33). Completed in M10 (gated files through the forms pipeline); until then it lists them. */
export const DownloadsListBlock: Block = {
  slug: 'downloadsList',
  interfaceName: 'DownloadsListBlock',
  labels: { singular: 'Downloads list', plural: 'Downloads lists' },
  admin: { group: 'Collections' },
  fields: [
    blockIntro('Brochures, reports and credentials to download, from Downloads.'),
    blockHeader('stacked'),
    {
      type: 'row',
      fields: [
        {
          name: 'type',
          type: 'select',
          defaultValue: 'all',
          options: [
            { label: 'All', value: 'all' },
            { label: 'Brochures', value: 'brochure' },
            { label: 'Reports', value: 'report' },
            { label: 'Credentials', value: 'credential' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'division',
          type: 'relationship',
          relationTo: 'divisions',
          admin: { width: '50%', description: 'Only this division’s files. Empty: all.' },
        },
      ],
    },
    {
      name: 'emptyText',
      type: 'text',
      localized: true,
      admin: { description: 'Shown when there is nothing to list.' },
    },
    sectionSettingsWith({ spacingTop: '150', spacingBottom: '150' }),
  ],
}
