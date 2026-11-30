import type { CountedFiguresBlock } from '@/payload-types'
import { refImage } from '@/seed/images'
import { statDoc } from '@/seed/stats'

/** People: the SILA for Change Foundation, on navy. */
export const countedFiguresSeed: CountedFiguresBlock = {
  blockType: 'countedFigures',
  header: {
    layout: 'split',
    label: 'SILA for Change Foundation',
    title: 'NURTURING THE NEXT GENERATION.',
    compactTitle: true,
    lede: 'At SILA, we believe that education is the most powerful tool to create long-term, meaningful change, not just for individuals but for entire families.',
    body: [
      'That is why we launched the SILA for Change Foundation, a dedicated initiative supporting the educational journeys of our frontline employees’ children.',
      'Through the foundation, we provide education grants that reimburse tuition and academic expenses, so that financial limitations do not become a barrier to a child’s future. The foundation has supported over {{stat:foundation-children-words}} children, from pre-primary to secondary school, and currently helps more than {{stat:foundation-students-words}} students pursue university education.',
    ].join('\n\n'),
  },
  image: refImage('ppl-foundation', 'Children supported by the SILA for Change Foundation'),
  pattern: '0',
  figures: [
    {
      stat: statDoc('foundation-children'),
      label: 'Children supported, from pre-primary to secondary school',
      squares: 120,
      columns: 24,
      columnsMobile: 20,
      accent: true,
      unit: '1 square = 10 children',
    },
    {
      stat: statDoc('foundation-students'),
      label: 'Students at university today',
      squares: 45,
      columns: 24,
      columnsMobile: 20,
      accent: true,
      unit: '1 square = 1 student',
    },
  ],
  section: { theme: 'navy', spacingTop: '150', spacingBottom: '150' },
}
