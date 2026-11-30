import { diagramBlock, diagramLabel } from '../diagram-block'

/** Steps joined by a line, one highlighted (block 21). */
export const StepPathBlock = diagramBlock({
  slug: 'stepPath',
  interfaceName: 'StepPathBlock',
  singular: 'Step path',
  description: 'Numbered steps joined by a line, with one step highlighted, beside a heading.',
  layout: 'split',
  fields: [
    diagramLabel,
    {
      type: 'row',
      fields: [
        {
          name: 'stepLabel',
          type: 'text',
          localized: true,
          defaultValue: 'Step {n}',
          admin: { width: '50%', description: 'Above each step; {n} is its number (01, 02 …).' },
        },
        {
          name: 'highlight',
          type: 'number',
          min: 1,
          admin: { width: '50%', description: 'The step drawn in orange (1 for the first).' },
        },
      ],
    },
    {
      name: 'steps',
      type: 'array',
      minRows: 2,
      maxRows: 8,
      fields: [{ name: 'text', type: 'text', localized: true, required: true }],
    },
  ],
})
