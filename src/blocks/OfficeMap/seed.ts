import type { OfficeMapBlock } from '@/payload-types'

/**
 * Contact, "Corporate office" (reference/v7 d-contact-1). The maps links come from the owner;
 * until then Open in maps searches Google Maps for the address, and the embed stays empty.
 */
export const officeMapSeed: OfficeMapBlock = {
  blockType: 'officeMap',
  label: 'Corporate office',
  title: 'FIND US IN\nWORLI',
  sub: 'Corporate office',
  address: 'A-301, Neelam Centre, Hind Cycle Marg, Worli, Mumbai 400030, India',
  mapsLabel: 'Open in maps',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=A-301%2C+Neelam+Centre%2C+Hind+Cycle+Marg%2C+Worli%2C+Mumbai+400030',
  place: 'SILA Properties, Worli',
  embedUrl: null,
  section: { theme: 'limestone', spacingTop: '160', spacingBottom: '160' },
}
