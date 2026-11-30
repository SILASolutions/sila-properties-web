import { diagramBlock, diagramLabel } from '../diagram-block'

/** Deployment cities in a row, the first marked orange (block 25). */
export const CitiesStripBlock = diagramBlock({
  slug: 'citiesStrip',
  interfaceName: 'CitiesStripBlock',
  singular: 'Cities strip',
  description: 'The cities a service is deployed in, in a row, the first one marked in orange.',
  layout: 'split',
  fields: [
    diagramLabel,
    {
      name: 'cities',
      type: 'array',
      minRows: 1,
      fields: [{ name: 'name', type: 'text', localized: true, required: true }],
    },
  ],
})
