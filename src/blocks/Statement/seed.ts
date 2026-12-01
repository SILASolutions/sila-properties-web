import type { StatementBlock } from '@/payload-types'
import { refImage } from '@/seed/images'

/** Home's introduction (reference/v7 d-home-1, section 3). */
export const statementSeed: StatementBlock = {
  blockType: 'statement',
  label: 'Introduction',
  lines: [
    {
      before: 'WE ARE CREATING',
      image: refImage('gallery-30-little-gibbs-3', 'A lounge at 30 Little Gibbs at dusk'),
      after: 'THE',
    },
    {
      before: 'PLACES',
      image: refImage('gallery-inner-circle-4', 'A garden room at Inner Circle'),
      after: 'THAT WILL SHAPE',
    },
    {
      before: 'WHAT COMES',
      image: refImage('gallery-30-little-gibbs-6', 'A lit doorway at 30 Little Gibbs'),
      after: 'NEXT',
    },
  ],
  sub: 'The development arm of SILA Group',
  lede: 'SILA Group spent nine years caring for other people’s buildings before it began developing its own.',
  cta: { label: 'Read our story', type: 'external', url: '/about', style: 'outline' },
  section: { theme: 'limestone', spacingTop: '160', spacingBottom: '160' },
}
