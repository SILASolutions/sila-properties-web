import type { DownloadsListBlock } from '@/payload-types'

/** Downloads: project brochures and the corporate profile. */
export const downloadsListSeed: DownloadsListBlock = {
  blockType: 'downloadsList',
  header: { layout: 'stacked', label: 'Downloads', title: 'BROCHURES.' },
  type: 'all',
  emptyText: 'Brochures will appear here as they are added.',
  section: { spacingTop: '150', spacingBottom: '150' },
}
