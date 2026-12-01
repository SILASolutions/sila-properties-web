'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'

import type { PatternId } from './halftone/field'
import { useMotion } from './MotionProvider'
import { readToken } from './tokens'
import { attachVeil, clearVeil, coverVeil, uncoverVeil, type VeilMode } from './veil'

type PageVeilProps = {
  /**
   * The halftone pattern per path (the reference's ROUTE_PAT): each page's opening pattern
   * (src/lib/veil-patterns.ts). Paths not listed use pattern 0.
   */
  patterns?: Record<string, PatternId>
}

/** Waits two frames and 60ms for the new page to paint (at most 250ms), as the reference does. */
const settle = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => window.setTimeout(resolve, 60)))
    window.setTimeout(resolve, 250)
  })

/** Two frames: the new page has painted once. */
const twoFrames = () =>
  new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  )

/** How long to wait for a navigation before lifting the veil anyway. */
const NAVIGATION_TIMEOUT_MS = 8000

/** A same-origin page link that should get the veil, or null. */
function veiledLink(event: MouseEvent): URL | null {
  if (event.defaultPrevented || event.button !== 0) return null
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null
  const anchor = (event.target as Element | null)?.closest?.('a[href]')
  if (!(anchor instanceof HTMLAnchorElement)) return null
  if ((anchor.target && anchor.target !== '_self') || anchor.hasAttribute('download')) return null
  if (anchor.hasAttribute('data-no-veil')) return null
  const url = new URL(anchor.href, window.location.href)
  if (url.origin !== window.location.origin) return null
  // Same page (an anchor link or a reload): no transition.
  if (url.pathname === window.location.pathname) return null
  if (/^\/(admin|api)(\/|$)/.test(url.pathname)) return null
  return url
}

/**
 * The navy halftone veil around client-side page changes (the reference's cover/uncover). It
 * intercepts clicks on internal links before Next.js does, covers the screen in the destination
 * page's pattern, navigates, and dissolves once the new page has painted.
 * - full: halftone mask; lite: a plain fade; off: no veil.
 */
export function PageVeil({ patterns = {} }: PageVeilProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const router = useRouter()
  const pathname = usePathname()
  const { tier, allows } = useMotion()
  const arrived = useRef<(() => void) | null>(null)
  const navigating = useRef(false)
  const patternsRef = useRef(patterns)

  useEffect(() => {
    patternsRef.current = patterns
  }, [patterns])

  useEffect(() => (ref.current ? attachVeil(ref.current) : undefined), [])

  // The new page has rendered.
  useEffect(() => {
    arrived.current?.()
    arrived.current = null
  }, [pathname])

  useEffect(() => {
    if (!tier || !allows('veil')) return
    const mode: VeilMode = tier === 'lite' ? 'fade' : 'mask'

    const go = async (url: URL) => {
      navigating.current = true
      const root = document.documentElement
      const navy = readToken('burgundy')
      const orange = readToken('clay')
      const pattern = patternsRef.current[url.pathname] ?? 0
      try {
        const grid = await coverVeil(pattern, navy, orange, mode)
        // Under the full cover, headlines drop below their line masks (typography.css), so the
        // new page's rise into place as the veil lifts: the reference's `.page.pre`.
        root.classList.add('pre')
        const arrival = new Promise<void>((resolve) => {
          arrived.current = resolve
          window.setTimeout(resolve, NAVIGATION_TIMEOUT_MS)
        })
        router.push(`${url.pathname}${url.search}${url.hash}`)
        await arrival
        await twoFrames()
        root.classList.remove('pre')
        await settle()
        await uncoverVeil(grid, navy, orange, mode)
      } finally {
        root.classList.remove('pre')
        clearVeil()
        navigating.current = false
      }
    }

    // Capture phase on the document runs before React's own listeners, so next/link never sees
    // the click; the navigation happens after the cover instead.
    const onClick = (event: MouseEvent) => {
      const url = veiledLink(event)
      if (!url) return
      event.preventDefault()
      event.stopPropagation()
      if (!navigating.current) void go(url)
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [tier, allows, router])

  return <canvas ref={ref} id="veil" aria-hidden="true" />
}
