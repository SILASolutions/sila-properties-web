import type { OptionCardsBlock } from '@/payload-types'

/** Equipment: wet and dry lease on their own. */
export const optionCardsSeed: OptionCardsBlock = {
  blockType: 'optionCards',
  header: { layout: 'none' },
  options: [
    { title: 'Wet lease', text: 'Equipment with trained SILA operators.', icon: 'with' },
    { title: 'Dry lease', text: 'Equipment alone.', icon: 'without' },
  ],
  section: { spacingTop: '150', spacingBottom: 'none' },
}
