import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * Projects as full-screen panels that stack as the page scrolls (docs/DESIGN_INVENTORY.md, Home
 * 5): each a photograph with its counter, kicker, name, tagline, a status line and View project.
 */
export const ProjectsShowcaseBlock: Block = {
  slug: 'projectsShowcase',
  interfaceName: 'ProjectsShowcaseBlock',
  labels: { singular: 'Projects showcase', plural: 'Projects showcases' },
  admin: { group: 'Collections' },
  fields: [
    blockIntro(
      'Projects as full-screen photographs that slide over one another as the page scrolls.',
    ),
    {
      name: 'panels',
      type: 'array',
      minRows: 1,
      maxRows: 6,
      labels: { singular: 'Panel', plural: 'Panels' },
      fields: [
        { name: 'project', type: 'relationship', relationTo: 'projects', required: true },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          admin: { description: 'Leave empty to use the project’s hero photo.' },
        },
        {
          name: 'status',
          type: 'text',
          localized: true,
          admin: { description: 'The small line over View project, e.g. "Phase 3 under way".' },
        },
      ],
    },
    // Sticky panels don't rise as they enter (the design's review page, ADR-0003).
    sectionSettingsWith({ theme: 'burgundy', spacingTop: 'none', spacingBottom: 'none' }),
  ],
}
