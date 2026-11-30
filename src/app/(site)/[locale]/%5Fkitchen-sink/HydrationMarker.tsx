'use client'

import { useEffect } from 'react'

/**
 * Flags the page once React has hydrated it. The visual tests wait for this before they move
 * elements around; moving them during hydration makes React re-render and discard the changes.
 */
export function HydrationMarker() {
  useEffect(() => {
    document.documentElement.dataset.hydrated = ''
  }, [])
  return null
}
