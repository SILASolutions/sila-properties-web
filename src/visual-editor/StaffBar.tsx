'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

import { editHref, type EditTarget, looksLikeStaff, markStaff } from './staff'

/**
 * "Edit this page", on the live site, for people signed in to the admin (ADR-0024). Visitors
 * never see it and their browsers never ask: it wakes only when the admin's hint cookie is there,
 * and shows only once the server says who's signed in. Hidden inside the editor's and the
 * preview's frames, and for the rest of the visit once someone hides it. Staff text, not site
 * copy, like the admin's.
 */
const HIDDEN = 'sila-staff-bar-hidden'
const CONTENT = ['superAdmin', 'publisher', 'editor']
const EDITS: Record<EditTarget['collection'], string[]> = {
  pages: CONTENT,
  insights: CONTENT,
  projects: CONTENT,
  jobs: ['superAdmin', 'hr'],
}

type Me = { user?: { roles?: string[] | null } | null }

/** Collections whose documents have drafts, so the bar can say a page has changes not live. */
const DRAFTS: EditTarget['collection'][] = ['pages', 'insights', 'projects']

/**
 * What the bar says about the page beside "Edit this page" (ADR-0027): changes not live yet,
 * waiting for review or sent back, and review notes still open. Asked only once the server has
 * said someone's signed in.
 */
async function stateOf(edit: EditTarget, signal: AbortSignal): Promise<string[]> {
  if (!DRAFTS.includes(edit.collection)) return []
  const get = (url: string) =>
    fetch(url, { credentials: 'include', signal }).then((r) => (r.ok ? r.json() : null))
  const [latest, notes] = await Promise.all([
    get(
      `/api/${edit.collection}/${edit.id}?draft=true&depth=0&select[_status]=true&select[reviewStatus]=true`,
    ) as Promise<{ _status?: string; reviewStatus?: string } | null>,
    edit.collection === 'pages'
      ? (get(
          `/api/review-notes?where[page][equals]=${edit.id}&where[resolved][not_equals]=true&limit=1&depth=0`,
        ) as Promise<{ totalDocs?: number } | null>)
      : Promise.resolve(null),
  ])
  const state: string[] = []
  if (latest?._status === 'draft') state.push('Changes not live yet')
  if (latest?.reviewStatus === 'pending') state.push('Waiting for review')
  if (latest?.reviewStatus === 'changesRequested') state.push('Changes asked for')
  const open = notes?.totalDocs ?? 0
  if (open) state.push(`${open} ${open === 1 ? 'note' : 'notes'}`)
  return state
}

export function StaffBar({ edit }: { edit?: EditTarget }) {
  const [roles, setRoles] = useState<string[] | null>(null)
  const [state, setState] = useState<string[]>([])

  useEffect(() => {
    if (window.parent !== window || !looksLikeStaff()) return
    try {
      if (window.sessionStorage.getItem(HIDDEN)) return
    } catch {
      // Storage blocked: show it.
    }
    const controller = new AbortController()
    fetch('/api/users/me', { credentials: 'include', signal: controller.signal })
      .then((response) => (response.ok ? (response.json() as Promise<Me>) : null))
      .then(async (me) => {
        if (!me?.user) {
          // Signed out since: the hint goes, so this browser stops asking.
          markStaff(false)
          return
        }
        const mine = me.user.roles ?? []
        setRoles(mine)
        if (edit && mine.some((role) => EDITS[edit.collection].includes(role)))
          setState(await stateOf(edit, controller.signal).catch(() => []))
      })
      .catch(() => {})
    return () => controller.abort()
  }, [edit])

  if (!roles) return null
  const canEdit = edit && roles.some((role) => EDITS[edit.collection].includes(role))

  const hide = () => {
    try {
      window.sessionStorage.setItem(HIDDEN, '1')
    } catch {
      // Storage blocked: hidden until the next page.
    }
    setRoles(null)
  }

  return (
    <nav className="staff-bar" aria-label="Admin" data-snap-ignore>
      <span className="staff-bar__mark">Signed in</span>
      {canEdit && state.length ? (
        <span className="staff-bar__state">{state.join(' · ')}</span>
      ) : null}
      {canEdit ? (
        <Link className="staff-bar__edit" href={editHref(edit)} prefetch={false}>
          Edit this page
        </Link>
      ) : null}
      <Link href="/admin" prefetch={false}>
        Admin
      </Link>
      <button type="button" onClick={hide}>
        Hide
      </button>
    </nav>
  )
}
