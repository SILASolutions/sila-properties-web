import type { ProjectDirectoryBlock } from '@/payload-types'

/** Projects page (M11). */
export const projectDirectorySeed: ProjectDirectoryBlock = {
  blockType: 'projectDirectory',
  header: { layout: 'split', label: 'Projects', title: 'WHERE WE WORK.', compactTitle: true },
  filters: { sector: true, city: true, division: true },
  showMap: true,
  emptyText: 'Projects will appear here as they are added.',
  section: { spacingTop: '150', spacingBottom: '150' },
}
