import { diagramBlock, diagramLabel } from '../diagram-block'

/** Fee → SLAs → scorecard (block 20). */
export const OutputModelBlock = diagramBlock({
  slug: 'outputModel',
  interfaceName: 'OutputModelBlock',
  singular: 'Output model',
  description:
    'A model that runs from what is paid for to what is measured, like fee → SLAs → scorecard.',
  layout: 'split',
  fields: [
    diagramLabel,
    {
      type: 'row',
      fields: [
        { name: 'first', type: 'text', localized: true, required: true, admin: { width: '33%' } },
        { name: 'second', type: 'text', localized: true, required: true, admin: { width: '33%' } },
        {
          name: 'outcome',
          type: 'text',
          localized: true,
          required: true,
          admin: { width: '34%', description: 'Shown with the scorecard squares.' },
        },
      ],
    },
  ],
})
