import type { Block } from 'payload'

import { blockIntro } from '@/payload/fields/block-intro'
import { sectionSettings } from '@/payload/fields/section-settings'

/**
 * Long-form copy: legal pages, policies and any text without a design of its own (BLUEPRINT
 * §6.4, block 9). Bold, italic, links, lists and stat tokens, in the body type.
 */
export const RichTextBlock: Block = {
  slug: 'richText',
  interfaceName: 'RichTextBlock',
  labels: { singular: 'Rich text', plural: 'Rich text' },
  admin: { group: 'Content' },
  fields: [
    blockIntro('Long-form copy with headings, lists and links, for legal pages and articles.'),
    {
      name: 'label',
      type: 'text',
      localized: true,
      admin: { description: 'The small line above the title, with the square. Optional.' },
    },
    {
      name: 'title',
      type: 'text',
      localized: true,
      admin: { description: 'Optional. The first block on a page holds its main heading.' },
    },
    {
      name: 'body',
      type: 'richText',
      localized: true,
      required: true,
      admin: { description: 'Type {{stat:key}} for a figure from Figures, e.g. {{stat:sqft}}.' },
    },
    sectionSettings,
  ],
}
