import type { DownloadsListBlock } from '@/payload-types'

/** Downloads (M10). */
export const downloadsListSeed: DownloadsListBlock = {
  blockType: 'downloadsList',
  header: { layout: 'stacked', label: 'Downloads', title: 'BROCHURES AND REPORTS.' },
  type: 'all',
  emptyText: 'Downloads will appear here as they are added.',
  section: { spacingTop: '150', spacingBottom: '150' },
}
