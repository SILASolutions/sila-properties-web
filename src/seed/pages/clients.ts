import { citiesStripSeed } from '@/blocks/CitiesStrip/seed'
import { clientGroupsSeed } from '@/blocks/ClientGroups/seed'
import { numberedListSeed } from '@/blocks/NumberedList/seed'
import type { CitiesStripBlock, NumberedListBlock } from '@/payload-types'

import { enquiry, hero, type PageSeed } from './parts'

/**
 * The sectors, from Sectors, under the cities: 82 frame px (40 on phones), plus the reference
 * grid's 21 row gap on desktop. The client groups band sits 137 below (24 on phones).
 */
const sectors: NumberedListBlock = {
  ...numberedListSeed,
  header: { layout: 'none' },
  source: 'sectors',
  items: [],
  section: {
    spacingTop: 'custom',
    spacingBottom: 'custom',
    customSpacing: { topDesktop: 103, topMobile: 40, bottomDesktop: 137, bottomMobile: 24 },
  },
}

/**
 * The cities strip without the hero's headline: the reference repeats "BUILT ON TRUST. DRIVEN
 * BY RELATIONSHIPS." here, and M6 (b) asks for the lede alone.
 */
const cities: CitiesStripBlock = {
  ...citiesStripSeed,
  header: { ...citiesStripSeed.header, title: null },
}

/** Clients: sectors, deployment cities and the client portfolio. */
export const clientsPage: PageSeed = {
  slug: 'clients',
  title: 'Clients',
  description:
    'Developers, corporates and institutions across every sector, many of whom have grown with SILA from a single site.',
  layout: [
    hero({
      label: 'Clients',
      sub: 'Many started with a single site.',
      title: 'BUILT ON TRUST.\nDRIVEN BY RELATIONSHIPS.',
      pattern: '3',
      wide: true,
    }),
    cities,
    sectors,
    clientGroupsSeed,
    enquiry(),
  ],
}
