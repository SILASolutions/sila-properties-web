'use client'

import {
  Button,
  toast,
  useAuth,
  useDocumentInfo,
  useFormFields,
  useFormModified,
} from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

/**
 * "Submit for review" for editors (BLUEPRINT §7), beside the save buttons. It marks the saved
 * draft as waiting for review, which emails every publisher. Publishers don't see it: they
 * publish or schedule directly.
 */
export function SubmitForReview() {
  const { user } = useAuth()
  const { id, collectionSlug, globalSlug } = useDocumentInfo()
  const modified = useFormModified()
  const status = useFormFields(([fields]) => fields.reviewStatus?.value as string | undefined)
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  const roles = (user as { roles?: string[] } | null)?.roles ?? []
  const isEditorOnly =
    roles.includes('editor') && !roles.includes('publisher') && !roles.includes('superAdmin')
  // A document, or a global (the header, the footer, UI Strings …).
  const endpoint =
    collectionSlug && id
      ? `/api/${collectionSlug}/${id}`
      : globalSlug
        ? `/api/globals/${globalSlug}`
        : null
  if (!isEditorOnly || !endpoint) return null

  const pending = status === 'pending'
  const submit = async () => {
    setBusy(true)
    try {
      const response = await fetch(`${endpoint}?draft=true`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ reviewStatus: 'pending' }),
      })
      if (!response.ok) throw new Error(String(response.status))
      toast.success('Submitted for review. Publishers have been emailed.')
      router.refresh()
    } catch {
      toast.error('Couldn’t submit for review. Save the draft and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Button
      // The help screenshots and the tour point at it (ADR-0023).
      id="action-submit-for-review"
      buttonStyle="secondary"
      size="medium"
      disabled={busy || modified || pending}
      tooltip={modified ? 'Save the draft first' : undefined}
      onClick={submit}
    >
      {pending ? 'Waiting for review' : 'Submit for review'}
    </Button>
  )
}
