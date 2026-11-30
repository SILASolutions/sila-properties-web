'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

import { markAccent } from './accent'

/** Phones and laptops can show different headlines, so the choice is made again across it. */
const PHONE = '(max-width: 760px)'

/**
 * Picks the page's one orange mark (ADR-0029): on every page, again whenever the page's content
 * changes (a page change, the visual editor drawing a change), and when the screen crosses the
 * phone size. Renders nothing.
 */
export function OneAccent() {
  const pathname = usePathname()

  useEffect(() => {
    let timer = 0
    const pick = () => {
      timer = 0
      markAccent(document)
    }
    const later = () => {
      timer ||= window.setTimeout(pick, 60)
    }
    pick()
    const changes = new MutationObserver(later)
    changes.observe(document.body, { childList: true, subtree: true })
    const phone = window.matchMedia(PHONE)
    phone.addEventListener('change', later)
    return () => {
      window.clearTimeout(timer)
      changes.disconnect()
      phone.removeEventListener('change', later)
    }
  }, [pathname])

  return null
}
