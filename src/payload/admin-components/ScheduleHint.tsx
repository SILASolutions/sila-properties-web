'use client'

import { useAuth, useDocumentInfo } from '@payloadcms/ui'

/**
 * Payload's Schedule Publish window preselects "Unpublish" for a document that has never been
 * live (it reads "no newer drafts" as "already published"), and saving that schedules nothing.
 * This reminds publishers to pick "Publish" until the document's first publish (ADR-0006).
 */
export function ScheduleHint() {
  const { user } = useAuth()
  const { id, hasPublishedDoc } = useDocumentInfo()

  const roles = (user as { roles?: string[] } | null)?.roles ?? []
  const canPublish = roles.includes('publisher') || roles.includes('superAdmin')
  if (!canPublish || !id || hasPublishedDoc) return null

  return (
    <span
      style={{
        alignSelf: 'center',
        fontSize: 12,
        lineHeight: 1.3,
        maxWidth: 220,
        color: 'var(--theme-elevation-600)',
      }}
    >
      Not live yet. To schedule it, choose “Publish” in Schedule Publish.
    </span>
  )
}
