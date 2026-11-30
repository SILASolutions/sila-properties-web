import type { IntroBlock } from '@/payload-types'

/** Advisory: the intro with its two founding years. */
export const introSeed: IntroBlock = {
  blockType: 'intro',
  label: 'Intro',
  lead: 'SILA Advisory began in 2014 as a joint venture with CM&D, USA, and has worked independently since 2018.',
  body: 'The Advisory team has partnered with global funds, capital providers and landowners, advising on and monitoring real estate transactions valued at over {{stat:deals-advised-words}}.',
  extra: 'figures',
  figures: [
    { value: '2014', label: 'Founded as a joint venture with CM&D, USA' },
    { value: '2018', label: 'Working independently' },
  ],
  section: { spacingTop: '150', spacingBottom: 'none' },
}

/** Equipment: wet and dry lease. */
export const introOptionsSeed: IntroBlock = {
  blockType: 'intro',
  label: 'Intro',
  lead: 'SILA Material Handling Equipment brings our operational discipline to warehouses, plants and ports.',
  body: 'Clients can choose a wet lease with trained SILA operators, or a dry lease of equipment alone, supported by our equipment and service partner, Nilkamal.',
  extra: 'options',
  options: [
    { title: 'Wet lease', text: 'Equipment with trained SILA operators.', icon: 'with' },
    { title: 'Dry lease', text: 'Equipment alone.', icon: 'without' },
  ],
  section: { spacingTop: '150', spacingBottom: 'none' },
}
