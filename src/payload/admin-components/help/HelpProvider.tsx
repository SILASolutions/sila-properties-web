'use client'

import { useAuth } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react'

import type { Role } from '../../access/roles'
import { HelpPanel } from './HelpPanel'
import { Tour } from './Tour'
import { type Tour as TourData, type TourId, tourFor } from './tours'
import { markStaff } from '@/visual-editor/staff'

/**
 * Help everywhere in the admin (ADR-0023): the side panel's state, and the guided tours. A tour
 * starts by itself the first time someone opens a screen that has one; which tours they've seen
 * is kept on their account (`toursSeen`), so it shows once on any computer, and in the browser
 * too, so a save that failed still counts.
 */
type HelpApi = {
  open: boolean
  /** The guide the panel shows; null lists the guides for this screen. */
  guide: string | null
  openHelp: (guide?: string | null) => void
  closeHelp: () => void
  toggleHelp: () => void
  /** The tour of this screen, if it has one. */
  tour: TourData | null
  startTour: () => void
}

const HelpContext = createContext<HelpApi | null>(null)

export function useHelp(): HelpApi {
  const api = useContext(HelpContext)
  if (!api) throw new Error('useHelp needs the HelpProvider')
  return api
}

const OPEN_KEY = 'sila-help-open'
const SEEN_KEY = 'sila-tours-seen'

/** Browser storage, which a private window may refuse: then nothing is remembered. */
const read = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}
const write = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // Nothing remembered; the account still keeps the tours seen.
  }
}

/** The tours this browser has shown. */
const seenHere = (): TourId[] => {
  try {
    const value: unknown = JSON.parse(read(SEEN_KEY) ?? '[]')
    return Array.isArray(value) ? (value as TourId[]) : []
  } catch {
    return []
  }
}

/** Whether the panel is open: a per-viewer convenience, so it stays open across screens. */
const panel = (() => {
  const listeners = new Set<() => void>()
  return {
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    get: () => read(OPEN_KEY) === '1',
    // Closed while the server renders: the browser's choice applies once it's running.
    server: () => false,
    set: (open: boolean) => {
      write(OPEN_KEY, open ? '1' : '0')
      listeners.forEach((listener) => listener())
    },
  }
})()

type AccountUser = { id: number | string; roles?: Role[] | null; toursSeen?: unknown }

export function HelpProvider({ children }: { children?: ReactNode }) {
  const { user } = useAuth()
  const pathname = usePathname() ?? ''
  const account = user as AccountUser | null | undefined
  const roles = useMemo(() => (account?.roles ?? []) as Role[], [account?.roles])

  const open = useSyncExternalStore(panel.subscribe, panel.get, panel.server)
  const [guide, setGuide] = useState<string | null>(null)
  const [running, setRunning] = useState<TourData | null>(null)
  // Tours ended in this session, before the account's copy catches up.
  const [ended, setEnded] = useState<TourId[]>([])

  const seen = useMemo<TourId[] | null>(() => {
    if (!account) return null
    const onAccount = Array.isArray(account.toursSeen) ? (account.toursSeen as TourId[]) : []
    return [...new Set([...onAccount, ...seenHere(), ...ended])]
  }, [account, ended])

  // The site's "Edit this page" bar wakes only where this hint says someone's signed in.
  useEffect(() => markStaff(Boolean(account)), [account])

  const tour = useMemo(
    () => (account && pathname.startsWith('/admin') ? tourFor(pathname, roles) : null),
    [account, pathname, roles],
  )

  // A first visit to a screen with a tour starts it; so does ?tour (the panel's "take the tour").
  useEffect(() => {
    if (!tour || seen === null || running) return
    const params = new URLSearchParams(window.location.search)
    const asked = params.get('tour') === tour.id
    if (!asked && seen.includes(tour.id)) return
    // Asked for once: the address forgets it, so the tour doesn't start again when it ends.
    if (asked) {
      params.delete('tour')
      const rest = params.toString()
      window.history.replaceState(null, '', `${window.location.pathname}${rest ? `?${rest}` : ''}`)
    }
    const timer = window.setTimeout(() => setRunning(tour), 900)
    return () => window.clearTimeout(timer)
  }, [tour, seen, running])

  const markSeen = useCallback(
    (id: TourId) => {
      if (!account || !seen || seen.includes(id)) return
      const next = [...seen, id]
      setEnded((now) => [...now, id])
      write(SEEN_KEY, JSON.stringify(next))
      void fetch(`/api/users/${account.id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toursSeen: next }),
      }).catch(() => {})
    },
    [account, seen],
  )

  const api = useMemo<HelpApi>(
    () => ({
      open,
      guide,
      openHelp: (slug = null) => {
        setGuide(slug)
        panel.set(true)
      },
      closeHelp: () => panel.set(false),
      toggleHelp: () => panel.set(!panel.get()),
      tour,
      startTour: () => {
        if (tour) setRunning(tour)
      },
    }),
    [open, guide, tour],
  )

  return (
    <HelpContext.Provider value={api}>
      {children}
      {account ? <HelpPanel roles={roles} pathname={pathname} /> : null}
      {running ? (
        <Tour
          key={running.id}
          tour={running}
          onEnd={() => {
            markSeen(running.id)
            setRunning(null)
          }}
        />
      ) : null}
    </HelpContext.Provider>
  )
}
