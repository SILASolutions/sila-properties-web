import type { HeroFieldBlock } from '@/payload-types'

const section = { theme: 'burgundy', spacingTop: 'none', spacingBottom: 'none' } as const

/** About (reference/v7 d-about-1): a two-line title, smaller on phones. */
export const heroFieldSeed: HeroFieldBlock = {
  blockType: 'heroField',
  label: 'About us',
  sub: 'One principle, every project.',
  title: 'SHAPED\nBY PLACE',
  pattern: '0',
  smallOnPhones: true,
  section,
}
