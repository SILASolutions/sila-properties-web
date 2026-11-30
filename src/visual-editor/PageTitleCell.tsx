'use client'

import type { DefaultCellComponentProps } from 'payload'

/**
 * A page's title in the Pages list: it opens the page in the visual editor, where it's changed by
 * clicking on it (ADR-0024); "form" beside it opens every setting.
 */
export function PageTitleCell({ cellData, rowData }: DefaultCellComponentProps) {
  const id = (rowData as { id?: number | string }).id
  const title = String(cellData ?? '').trim()
  return (
    <span className="sila-title-cell">
      <a href={`/admin/visual/${id}`} title="Edit on the page">
        {/* A page started and never named still opens. */}
        {title || <em className="sila-title-cell__untitled">Untitled</em>}
      </a>
      <a className="sila-title-cell__form" href={`/admin/collections/pages/${id}`}>
        form
      </a>
    </span>
  )
}
