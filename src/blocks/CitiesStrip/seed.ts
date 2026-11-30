import type { CitiesStripBlock } from '@/payload-types'

const CITIES = [
  'Mumbai',
  'Bengaluru',
  'Delhi NCR',
  'Pune',
  'Ahmedabad',
  'Hyderabad',
  'Chennai',
  'Kolkata',
]

/** Clients: the deployment teams' cities (the sector list below is a NumberedList). */
export const citiesStripSeed: CitiesStripBlock = {
  blockType: 'citiesStrip',
  header: {
    layout: 'split',
    label: 'Specialised in every sector',
    title: 'BUILT ON TRUST. DRIVEN BY RELATIONSHIPS.',
    compactTitle: true,
    lede: 'SILA Solutions supports a diverse range of assets across India, with specialised deployment teams.',
  },
  label: 'Deployment teams',
  cities: CITIES.map((name) => ({ name })),
  section: { spacingTop: '150', spacingBottom: 'none' },
}
