import type { FigureGridBlock } from '@/payload-types'
import { statDoc } from '@/seed/stats'

/** FFS Food Services: seven figures in four columns. */
export const figureGridSeed: FigureGridBlock = {
  blockType: 'figureGrid',
  header: { layout: 'stacked', label: 'In numbers', title: 'FFS IN NUMBERS.' },
  columns: 4,
  size: 'f96',
  smallOnPhones: true,
  pattern: 'none',
  items: [
    ...[
      'ffs-years',
      'ffs-locations',
      'ffs-states',
      'ffs-professionals',
      'ffs-clients',
      'ffs-sqft',
    ].map((key) => ({ stat: statDoc(key) })),
    // The reference names this figure differently here than in "SILA in numbers".
    { stat: statDoc('meals'), label: 'Nutritious Meals Served Monthly' },
  ],
  section: { theme: 'ink', spacingTop: '150', spacingBottom: '150' },
}

/** Equipment: proven results with meters, over the pattern field. */
export const figureMetersSeed: FigureGridBlock = {
  blockType: 'figureGrid',
  header: { layout: 'stacked', label: 'Results', title: 'PROVEN RESULTS.' },
  columns: 3,
  size: 'f104',
  pattern: '1',
  items: [
    {
      stat: statDoc('mhe-cost-reduction'),
      compact: true,
      meter: { show: true, value: 30, range: 10 },
    },
    { stat: statDoc('mhe-productivity'), meter: { show: true, value: 25 } },
    { stat: statDoc('mhe-uptime'), meter: { show: true, value: 99 } },
  ],
  section: { theme: 'ink', spacingTop: '150', spacingBottom: '150' },
}
