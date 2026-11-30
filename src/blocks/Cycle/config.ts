import { diagramBlock, diagramLabel, titleText } from '../diagram-block'

/** Monitor → Benchmark → Act, and back (block 19). */
export const CycleBlock = diagramBlock({
  slug: 'cycle',
  interfaceName: 'CycleBlock',
  singular: 'Cycle',
  description:
    'Three steps in a loop that returns to the start, like Monitor → Benchmark → Act, beside a heading.',
  layout: 'split',
  fields: [diagramLabel, titleText(3, 3)],
})
