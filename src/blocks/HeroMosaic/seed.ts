import type { HeroMosaicBlock } from '@/payload-types'
import { refImage } from '@/seed/images'

/** The reference's people photos, in the Figma frames' order. */
const PEOPLE = [
  'fm-01',
  'fm-07',
  'fm-10',
  'fm-14',
  'fm-13',
  'mhe-04',
  'mhe-05',
  'mhe-03',
  'fc-05',
  'fc-06',
  '13',
]

/** Home direction B's hero (the reference's script; no route shows it). */
export const heroMosaicSeed: HeroMosaicBlock = {
  blockType: 'heroMosaic',
  tagline: 'Integrated facilities management.',
  title: 'FURTHER\nTOGETHER.',
  cta: { type: 'external', url: '/services', label: 'Explore Our Services', style: 'light' },
  tiles: PEOPLE.map((name) => ({ image: refImage(name, 'SILA team at work') })),
  section: { theme: 'ink', spacingTop: 'none', spacingBottom: 'none' },
}
