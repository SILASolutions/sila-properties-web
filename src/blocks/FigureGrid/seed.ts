import type { FigureGridBlock } from '@/payload-types'
import { statDoc } from '@/seed/stats'

/** About, "SILA Group" (reference/v7 d-about-3): the Group's four figures. */
export const figureGridSeed: FigureGridBlock = {
  blockType: 'figureGrid',
  header: {
    layout: 'stacked',
    label: 'SILA Group',
    title: 'WHERE EVERY BUSINESS POWERS THE NEXT.',
  },
  columns: 4,
  size: 'f96',
  smallOnPhones: true,
  pattern: 'none',
  items: ['group-sqft', 'group-cities', 'group-professionals', 'group-deals'].map((key) => ({
    stat: statDoc(key),
  })),
  section: { theme: 'burgundy', spacingTop: '160', spacingBottom: '160' },
}

/**
 * The meters variant, for the kitchen sink: the design has no meters, so this shows the
 * portfolio's figures with the meters off.
 */
export const figureMetersSeed: FigureGridBlock = {
  blockType: 'figureGrid',
  header: { layout: 'stacked', label: 'At a glance', title: 'SIX ADDRESSES, SIX STORIES.' },
  columns: 3,
  size: 'f104',
  pattern: '1',
  items: [{ stat: statDoc('gdv') }, { stat: statDoc('area') }, { stat: statDoc('projects') }],
  section: { theme: 'burgundy', spacingTop: '160', spacingBottom: '160' },
}
