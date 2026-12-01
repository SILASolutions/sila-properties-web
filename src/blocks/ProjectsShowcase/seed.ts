import type { ProjectsShowcaseBlock } from '@/payload-types'
import { refImage } from '@/seed/images'
import { projectDoc } from '@/seed/project-docs'

/** Home's four project panels (reference/v7 d-home-2, d-home-3). */
export const projectsShowcaseSeed: ProjectsShowcaseBlock = {
  blockType: 'projectsShowcase',
  panels: [
    {
      project: projectDoc('30-little-gibbs'),
      image: refImage(
        'gallery-30-little-gibbs-1',
        'A lounge at 30 Little Gibbs: artist’s impression',
      ),
      status: 'Completion December 2027',
    },
    { project: projectDoc('inner-circle'), image: null, status: 'Phase 3 under way' },
    { project: projectDoc('shubham'), image: null, status: 'Phases 1 and 2 complete' },
    { project: projectDoc('sila-tower'), image: null, status: null },
  ],
  section: { theme: 'burgundy', spacingTop: 'none', spacingBottom: 'none' },
}
