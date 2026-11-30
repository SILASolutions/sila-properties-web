import type { HeroSitesGridBlock } from '@/payload-types'
import { statDoc } from '@/seed/stats'

/** The reference's deployment cities: position on the map and site weight (Mumbai accented). */
export const CITIES = [
  { name: 'Delhi NCR', x: 0.47, y: 0.18, weight: 14 },
  { name: 'Ahmedabad', x: 0.27, y: 0.42, weight: 9 },
  { name: 'Mumbai', x: 0.29, y: 0.58, weight: 26, accent: true },
  { name: 'Pune', x: 0.34, y: 0.64, weight: 13 },
  { name: 'Hyderabad', x: 0.5, y: 0.66, weight: 12 },
  { name: 'Bengaluru', x: 0.45, y: 0.83, weight: 20 },
  { name: 'Chennai', x: 0.58, y: 0.84, weight: 12 },
  { name: 'Kolkata', x: 0.78, y: 0.45, weight: 10 },
]

/** Home: the direction A hero (ADR-0001). */
export const heroSitesGridSeed: HeroSitesGridBlock = {
  blockType: 'heroSitesGrid',
  tagline: 'INTEGRATED FACILITIES MANAGEMENT.',
  ctas: [
    { cta: { type: 'external', url: '/services', label: 'Explore Our Services', style: 'light' } },
    { cta: { type: 'external', url: '/contact', label: 'Request a Proposal', style: 'ghost' } },
  ],
  title: 'FURTHER\nTOGETHER.',
  figures: [
    { stat: statDoc('cities'), label: 'Cities' },
    { stat: statDoc('sqft'), label: 'Sq. Ft. Under Management' },
  ],
  cities: CITIES,
  section: { theme: 'ink', spacingTop: 'none', spacingBottom: 'none' },
}
