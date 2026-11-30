import { introSeed } from '@/blocks/Intro/seed'
import { splitStripSeed } from '@/blocks/Split/seed'
import { statGroupsSeed } from '@/blocks/StatGroups/seed'

import { enquiry, hero, type PageSeed } from './parts'

/**
 * Home (reference/v7 d-home-*), from the engine's blocks until M5 builds the design's own: the
 * hero, the figures at a glance, the introduction, the SILA difference and the enquiry form.
 */
export const homePage: PageSeed = {
  slug: 'home',
  title: 'Home',
  metaTitle: 'Further Together',
  description:
    'Residences, retreats and workplaces from South Mumbai to Alibaug, designed to stay ahead of their time.',
  sideways: false,
  layout: [
    hero({
      label: 'SILA Properties',
      sub: 'Beyond the build.',
      title: 'FURTHER\nTOGETHER.',
      pattern: '0',
    }),
    { ...statGroupsSeed, groups: (statGroupsSeed.groups ?? []).slice(0, 1) },
    introSeed,
    splitStripSeed,
    enquiry(),
  ],
}
