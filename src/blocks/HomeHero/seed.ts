import type { HomeHeroBlock } from '@/payload-types'
import { refImage } from '@/seed/images'

/** Home's opening (reference/v7 d-home-1). */
export const homeHeroSeed: HomeHeroBlock = {
  blockType: 'homeHero',
  label: 'SILA Properties',
  title: 'FURTHER\nTOGETHER.',
  sub: 'Beyond the build.',
  lede: 'Residences, retreats and workplaces from South Mumbai to Alibaug, designed to stay ahead of their time.',
  ctas: [
    {
      cta: {
        label: 'Explore our addresses',
        type: 'external',
        url: '/portfolio',
        style: 'outline',
      },
    },
    {
      cta: { label: 'Register your interest', type: 'external', url: '/contact', style: 'outline' },
    },
  ],
  image: refImage(
    'gallery-30-little-gibbs-5',
    '30 Little Gibbs at dusk over Malabar Hill: artist’s impression',
  ),
  mobileImage: null,
  caption: '30 Little Gibbs, Malabar Hill',
  captionNote: 'Artist’s impression',
  section: { theme: 'burgundy', spacingTop: 'none', spacingBottom: 'none' },
}
