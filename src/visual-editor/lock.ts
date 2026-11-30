'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * The editing lock (ADR-0027): Payload's own, so the form and the visual editor see each other.
 *
 * - While someone has the page open, a lock names them; Payload refuses anyone else's save while
 *   it's fresh (five minutes since it was last renewed), and its form shows who has the page.
 * - The editor holds the lock while it's open, renews it every minute, and gives it up on
 *   leaving. Payload clears a page's lock whenever the page is saved, so it's taken again after
 *   each save.
 * - Someone else has the page: the editor says who, and offers to look only or take over. Taken
 *   over while editing, it stops saving and says so; when the other person leaves, it's free again.
 */
export type Holder = { name: string; since: string }

export type LockState =
  | { kind: 'checking' }
  | { kind: 'mine' }
  /** Someone else had the page open when this editor opened: asked what to do. */
  | { kind: 'theirs'; holder: Holder }
  /** Looking only, while someone else has it. */
  | { kind: 'looking'; holder: Holder }
  /** Taken over by someone else while this editor had it. */
  | { kind: 'taken'; holder: Holder }

const LOCKS = '/api/payload-locked-documents'
/** Payload's default: a lock not renewed for five minutes has lapsed. */
const LAPSES = 5 * 60_000
const RENEW = 60_000

type LockDoc = {
  id: number | string
  updatedAt: string
  createdAt?: string
  user?: { value?: number | { id: number; name?: string | null; email?: string | null } }
}

const json = { 'content-type': 'application/json' }

async function newestLock(pageId: number | string): Promise<LockDoc | null> {
  const query = new URLSearchParams({
    'where[document.relationTo][equals]': 'pages',
    'where[document.value][equals]': String(pageId),
    sort: '-updatedAt',
    limit: '1',
    depth: '1',
    // The person's name, and their email if they have none: nothing else about them.
    'populate[users][name]': 'true',
    'populate[users][email]': 'true',
  })
  const response = await fetch(`${LOCKS}?${query}`, { credentials: 'include' })
  if (!response.ok) throw new Error(String(response.status))
  const { docs } = (await response.json()) as { docs?: LockDoc[] }
  return docs?.[0] ?? null
}

/** Every lock on the page, newest first. */
async function locksOf(pageId: number | string): Promise<LockDoc[]> {
  const query = new URLSearchParams({
    'where[document.relationTo][equals]': 'pages',
    'where[document.value][equals]': String(pageId),
    sort: '-updatedAt',
    limit: '50',
    depth: '0',
  })
  const response = await fetch(`${LOCKS}?${query}`, { credentials: 'include' })
  if (!response.ok) throw new Error(String(response.status))
  return ((await response.json()) as { docs?: LockDoc[] }).docs ?? []
}

const holderOf = (lock: LockDoc): { id: number | null; holder: Holder } => {
  const user = lock.user?.value
  const person = typeof user === 'object' ? user : null
  return {
    id: person ? person.id : typeof user === 'number' ? user : null,
    holder: {
      name: person?.name || person?.email || 'A colleague',
      since: lock.createdAt ?? lock.updatedAt,
    },
  }
}

/** When someone else opened it, in words: "2 minutes ago". */
export function since(iso: string, now = Date.now()): string {
  const minutes = Math.round((now - Date.parse(iso)) / 60_000)
  if (!Number.isFinite(minutes) || minutes < 1) return 'just now'
  return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(-minutes, 'minute')
}

export function useEditingLock(
  pageId: number | string,
  me: number,
  /** Someone else had it, and now nobody has: it's this person's to change again. */
  onFreed?: () => void,
) {
  const [state, setState] = useState<LockState>({ kind: 'checking' })
  const current = useRef<LockState>(state)
  const mine = useRef<LockDoc['id'] | null>(null)
  const freed = useRef(onFreed)
  useEffect(() => {
    freed.current = onFreed
  }, [onFreed])

  const set = useCallback((next: LockState) => {
    const was = current.current.kind
    current.current = next
    setState(next)
    if (next.kind === 'mine' && (was === 'theirs' || was === 'looking' || was === 'taken'))
      freed.current?.()
  }, [])

  /** A lock of this editor's own, newer than any other. */
  const take = useCallback(async () => {
    const response = await fetch(LOCKS, {
      method: 'POST',
      credentials: 'include',
      headers: json,
      body: JSON.stringify({
        document: { relationTo: 'pages', value: pageId },
        user: { relationTo: 'users', value: me },
      }),
    })
    if (response.ok) mine.current = ((await response.json()) as { doc: LockDoc }).doc.id
  }, [pageId, me])

  const release = useCallback((keepalive = false) => {
    const id = mine.current
    mine.current = null
    if (id !== null)
      void fetch(`${LOCKS}/${id}`, { method: 'DELETE', credentials: 'include', keepalive }).catch(
        () => {},
      )
  }, [])

  /** Who has the page now: hold it if it's free, or say who has it. */
  const check = useCallback(async () => {
    // Twice at most: a lock gone between reading and renewing it means someone took the page
    // over (their take-over removes it), so it's read again rather than taken back.
    for (let attempt = 0; attempt < 2; attempt++) {
      let lock: LockDoc | null
      try {
        lock = await newestLock(pageId)
      } catch {
        // Can't tell (offline): carry on as before.
        if (current.current.kind === 'checking') set({ kind: 'mine' })
        return
      }
      const fresh = lock && Date.now() - Date.parse(lock.updatedAt) < LAPSES
      const other = lock && fresh ? holderOf(lock) : null
      if (other && other.id !== me) {
        const was = current.current
        if (was.kind === 'mine') {
          mine.current = null
          set({ kind: 'taken', holder: other.holder })
        } else if (was.kind === 'checking') set({ kind: 'theirs', holder: other.holder })
        else set({ ...was, holder: other.holder })
        return
      }
      // Free, lapsed, or this person's own (in another tab, say).
      if (lock && fresh && lock.id === mine.current) {
        const renewed = await fetch(`${LOCKS}/${lock.id}`, {
          method: 'PATCH',
          credentials: 'include',
          headers: json,
          body: JSON.stringify({ user: { relationTo: 'users', value: me } }),
        })
          .then((r) => r.ok)
          .catch(() => false)
        if (!renewed) {
          mine.current = null
          continue
        }
      } else await take().catch(() => {})
      set({ kind: 'mine' })
      return
    }
  }, [pageId, me, set, take])

  /** Someone else has it: take it from them. Their next save is refused, and their form says so. */
  /** A take-over still writing its lock: saves wait for it, or Payload would refuse them. */
  const settling = useRef<Promise<void>>(Promise.resolve())

  const takeOver = useCallback(async () => {
    // Shown as theirs no longer at once; the lock is written behind. Taken on purpose, so no
    // "it's free again" notice.
    current.current = { kind: 'mine' }
    setState(current.current)
    const work = (async () => {
      // Their locks go first, so their editor's next renewal fails and it learns it was taken
      // over, rather than renewing its lock past this one.
      try {
        for (const lock of await locksOf(pageId))
          if (holderOf(lock).id !== me)
            await fetch(`${LOCKS}/${lock.id}`, { method: 'DELETE', credentials: 'include' })
      } catch {
        // Couldn't clear them: this lock, the newest, still wins.
      }
      await take().catch(() => {})
    })()
    settling.current = work
    await work
  }, [take, pageId, me])

  /** Resolves once a take-over's lock is written. */
  const whenReady = useCallback(() => settling.current, [])
  /** Whether this editor has the page. */
  const held = useCallback(() => current.current.kind === 'mine', [])

  const lookOnly = useCallback(() => {
    const was = current.current
    if (was.kind === 'theirs') set({ kind: 'looking', holder: was.holder })
  }, [set])

  /** A save clears the page's lock: taken again at once, so the form still sees it. */
  const afterSave = useCallback(() => {
    if (current.current.kind === 'mine') void take().catch(() => {})
  }, [take])

  useEffect(() => {
    void check()
    const timer = window.setInterval(() => void check(), RENEW)
    const leave = () => release(true)
    window.addEventListener('pagehide', leave)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('pagehide', leave)
      release(true)
    }
  }, [check, release])

  return { state, check, takeOver, lookOnly, afterSave, whenReady, held }
}
