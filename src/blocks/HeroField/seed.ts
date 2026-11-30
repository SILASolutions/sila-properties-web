import type { HeroFieldBlock } from '@/payload-types'
import { divisionBySlug } from '@/seed/divisions'

const section = { theme: 'ink', spacingTop: 'none', spacingBottom: 'none' } as const

/** About: a two-line title, smaller on phones. */
export const heroFieldSeed: HeroFieldBlock = {
  blockType: 'heroField',
  label: 'About',
  sub: 'From design to daily operation.',
  title: 'ONE PARTNER FOR THE\nLIFE OF EVERY ASSET.',
  pattern: '0',
  smallOnPhones: true,
  section,
}

/** Integrated Facility Management: the division's mark under the label. */
export const heroDivisionSeed: HeroFieldBlock = {
  blockType: 'heroField',
  label: 'Services · Facilities',
  sub: 'Your place, in good hands.',
  title: 'SILA FM',
  division: divisionBySlug('facilities'),
  pattern: '0',
  section,
}
