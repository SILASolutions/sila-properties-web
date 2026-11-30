import type { IntroBlock } from '@/payload-types'

/** Home, "Introduction" (reference/v7 d-home-1), with the two figures from About's story. */
export const introSeed: IntroBlock = {
  blockType: 'intro',
  label: 'Introduction',
  lead: 'We are creating the places that will shape what comes next.',
  body: 'SILA Group spent nine years caring for other people’s buildings before it began developing its own.',
  extra: 'figures',
  figures: [
    { value: '2010', label: 'SILA founded in Mumbai' },
    { value: '2019', label: 'SILA Properties launched' },
  ],
  section: { spacingTop: '160', spacingBottom: 'none' },
}
