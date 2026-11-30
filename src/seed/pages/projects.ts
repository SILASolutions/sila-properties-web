import { projectDirectorySeed } from '@/blocks/ProjectDirectory/seed'
import type { ProjectDirectoryBlock } from '@/payload-types'

import { beforeBand, enquiry, hero, type PageSeed } from './parts'

/**
 * Projects (M11; no reference design, ADR-0001): the hero, then the directory with its filters
 * and the map of India, then the enquiry band the reference ends its pages with.
 */
const directory: ProjectDirectoryBlock = beforeBand({
  ...projectDirectorySeed,
  header: { layout: 'none' },
})

export const projectsPage: PageSeed = {
  slug: 'projects',
  title: 'Projects',
  description:
    'Projects across India by sector, city and division, on a square-grid map of the country.',
  layout: [
    hero({
      label: 'Projects',
      sub: 'Sites across India.',
      title: 'WHERE\nWE WORK.',
      pattern: '1',
    }),
    directory,
    enquiry(),
  ],
}
