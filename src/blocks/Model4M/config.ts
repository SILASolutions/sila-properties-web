import { diagramBlock, diagramLabel } from '../diagram-block'

/** The 4M model, beside a stacked heading (block 22). */
export const Model4MBlock = diagramBlock({
  slug: 'model4m',
  interfaceName: 'Model4MBlock',
  singular: '4M model',
  description:
    'Four words in a 2 × 2 grid, each first letter drawn large (the 4M model), beside a stacked heading.',
  layout: 'stacked',
  fields: [
    diagramLabel,
    {
      name: 'cells',
      type: 'array',
      minRows: 4,
      maxRows: 4,
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'word',
              type: 'text',
              localized: true,
              required: true,
              admin: { width: '40%', description: 'Its first letter is drawn large.' },
            },
            { name: 'text', type: 'text', localized: true, admin: { width: '60%' } },
          ],
        },
      ],
    },
  ],
})
