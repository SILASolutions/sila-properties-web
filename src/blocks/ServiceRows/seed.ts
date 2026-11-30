import type { ServiceRowsBlock } from '@/payload-types'

/** Services: a row per division (from Divisions). */
export const serviceRowsSeed: ServiceRowsBlock = {
  blockType: 'serviceRows',
  header: {
    layout: 'split',
    label: 'Our divisions',
    title: 'TOGETHER, FROM TODAY TO WHAT’S NEXT.',
    lede: 'Each SILA division is a specialist in its field, supported by shared systems, governance and leadership. Together, they cover the full life of an asset, from design review and due diligence to daily operation, equipment and food services.',
  },
  section: { spacingTop: '150', spacingBottom: '150' },
}
