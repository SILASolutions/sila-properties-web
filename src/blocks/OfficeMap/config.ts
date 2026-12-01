import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettingsWith } from '@/payload/fields/section-settings'

/**
 * The office (docs/DESIGN_INVENTORY.md, Contact 3): the label, the title, the sub-label, the
 * address and Open in maps on the left; on the right, the map. The map comes from Google, so it
 * loads only when the visitor asks for it (owner, M0: a Google Maps embed; ADR-0005).
 */
export const OfficeMapBlock: Block = {
  slug: 'officeMap',
  interfaceName: 'OfficeMapBlock',
  labels: { singular: 'Office and map', plural: 'Offices and maps' },
  admin: { group: 'Conversion' },
  fields: [
    blockIntro('The office’s address with a link to maps, beside a map that loads when asked.'),
    { name: 'label', type: 'text', localized: true },
    {
      name: 'title',
      type: 'textarea',
      localized: true,
      required: true,
      admin: { description: 'In capitals. Each line here is a line of the title.' },
    },
    { name: 'sub', type: 'text', localized: true },
    { name: 'address', type: 'textarea', localized: true, required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'mapsLabel',
          type: 'text',
          localized: true,
          admin: { width: '30%', description: 'The button, e.g. "Open in maps".' },
        },
        {
          name: 'mapsUrl',
          type: 'text',
          admin: { width: '70%', description: 'The office on Google Maps (a share link).' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'place',
          type: 'text',
          localized: true,
          admin: { width: '30%', description: 'The pin’s name, e.g. "SILA Properties, Worli".' },
        },
        {
          name: 'embedUrl',
          type: 'text',
          admin: {
            width: '70%',
            description:
              'Google Maps’ embed address (Share → Embed a map → the src). Without it, only the pin shows.',
          },
        },
      ],
    },
    sectionSettingsWith({}),
  ],
}
