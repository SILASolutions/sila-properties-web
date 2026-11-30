import type { DivisionCardsBlock } from '@/payload-types'

/** Home direction A: the four divisions as tile-mosaic cards (from Divisions). */
export const divisionCardsSeed: DivisionCardsBlock = {
  blockType: 'divisionCards',
  header: {
    layout: 'wide',
    label: 'From advisory to operations.',
    title: 'FOUR SPECIALIST DIVISIONS, ONE SHARED STANDARD.',
    lede: 'Each SILA division is a specialist in its field, supported by shared systems, governance and leadership. Together, they cover the full life of an asset, from design review and due diligence to daily operation, equipment and food services.',
  },
  section: { spacingTop: '150', spacingBottom: 'none' },
}
