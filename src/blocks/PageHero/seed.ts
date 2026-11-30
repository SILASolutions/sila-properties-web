import type { PageHeroBlock } from '@/payload-types'
import { refImage } from '@/seed/images'

/** About's opening (reference/v7 d-about-1). */
export const pageHeroSeed: PageHeroBlock = {
  blockType: 'pageHero',
  crumb: 'About',
  label: 'About us',
  title: 'SHAPED\nBY PLACE',
  sub: 'One principle, every project',
  body: 'Led by brothers Sahil and Rushabh Vora, SILA Properties develops on one principle: a building should belong to its place. Each project begins with a close reading of its street, its history and the people who will live or work there. Our years inside buildings tell us what will last; the neighbourhood tells us what will fit.',
  ctas: [
    {
      cta: {
        label: 'Download corporate profile',
        type: 'external',
        url: '/contact',
        style: 'outline',
      },
    },
  ],
  image: refImage('about-lobby', 'A double-height lobby looking onto a garden'),
  imageHeight: 636,
  section: { theme: 'limestone', spacingTop: 'none', spacingBottom: '120' },
}
