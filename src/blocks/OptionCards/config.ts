import { diagramBlock } from '../diagram-block'

/** Two options side by side, e.g. wet and dry lease (block 23). */
export const OptionCardsBlock = diagramBlock({
  slug: 'optionCards',
  interfaceName: 'OptionCardsBlock',
  singular: 'Option cards',
  description: 'Two options side by side, each with a small square icon, like wet and dry lease.',
  layout: 'none',
  fields: [
    {
      name: 'options',
      type: 'array',
      minRows: 2,
      maxRows: 2,
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'text', type: 'textarea', localized: true },
        {
          name: 'icon',
          type: 'select',
          defaultValue: 'with',
          options: [
            { label: 'Two squares, one orange (with)', value: 'with' },
            { label: 'One square and an outline (without)', value: 'without' },
          ],
        },
      ],
    },
  ],
})
