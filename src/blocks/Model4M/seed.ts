import type { Model4MBlock } from '@/payload-types'

/** Equipment: the 4M model beside "Why SILA MHE". */
export const model4MSeed: Model4MBlock = {
  blockType: 'model4m',
  header: { layout: 'stacked', label: 'Why SILA MHE', title: 'WHY SILA MHE.' },
  label: 'The 4M Model',
  cells: [
    { word: 'Machine', text: 'Advanced equipment fleet' },
    { word: 'Man', text: 'Skilled operator workforce' },
    { word: 'Maintenance', text: 'Proactive service support' },
    { word: 'Method', text: 'Process-led excellence' },
  ],
  section: { spacingTop: '150', spacingBottom: 'none' },
}
