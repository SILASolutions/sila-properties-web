import type { NumberedListBlock } from '@/payload-types'
import { SECTORS } from '@/seed/sectors'

/** Home direction A, the sectors band (the full seed reads them from Sectors). */
export const numberedListSeed: NumberedListBlock = {
  blockType: 'numberedList',
  header: {
    layout: 'wide',
    label: 'Sectors',
    title: 'BUILT ON TRUST. DRIVEN BY RELATIONSHIPS.',
    titleWidth: 668,
    cta: { type: 'external', url: '/clients', label: 'View Our Clients', style: 'arrow' },
  },
  source: 'manual',
  items: SECTORS.map((text) => ({ text })),
  columns: 2,
  rows: 6,
  size: 'b22',
  section: { theme: 'ink', spacingTop: '150', spacingBottom: '150' },
}

/** Equipment: the fleet, large type, under a label alone. */
export const numberedListLargeSeed: NumberedListBlock = {
  blockType: 'numberedList',
  header: { layout: 'wide', label: 'Equipment' },
  source: 'manual',
  items: [
    'Battery Operated Pallet Trucks',
    'Hand Operated Pallet Trucks',
    'Forklifts',
    'Stackers',
    'Reach Trucks',
    'Articulated Forklifts',
    'VNA Trucks / Aisle Masters',
    'Order Picker & Tow Truck',
  ].map((text) => ({ text })),
  columns: 2,
  rows: 4,
  size: 't40',
  section: { spacingTop: '150', spacingBottom: 'none' },
}
