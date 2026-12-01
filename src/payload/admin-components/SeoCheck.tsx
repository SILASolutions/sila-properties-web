'use client'

import { useFormFields } from '@payloadcms/ui'

import { seoGaps } from './seo-gaps'

/**
 * What a document's search and sharing fields still lack (M12, BLUEPRINT §10), under them in
 * the admin: a description and a share image.
 */
export function SeoCheck() {
  const title = useFormFields(([fields]) => fields['meta.title']?.value) as string | undefined
  const description = useFormFields(([fields]) => fields['meta.description']?.value) as
    string | undefined
  const image = useFormFields(([fields]) => fields['meta.image']?.value)
  const gaps = seoGaps({ title, description, image })
  return (
    <div
      role="status"
      style={{
        margin: '8px 0 24px',
        padding: '12px 16px',
        borderLeft: `3px solid ${gaps.length ? 'var(--theme-warning-500)' : 'var(--theme-success-500)'}`,
        background: 'var(--theme-elevation-50)',
        fontSize: 13,
        lineHeight: 1.45,
      }}
    >
      {gaps.length ? (
        <>
          <strong>Search and sharing: {gaps.length} to look at</strong>
          <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
            {gaps.map((gap) => (
              <li key={gap}>{gap}</li>
            ))}
          </ul>
        </>
      ) : (
        <strong>Search and sharing: complete.</strong>
      )}
    </div>
  )
}
