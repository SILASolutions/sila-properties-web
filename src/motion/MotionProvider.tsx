'use client'

import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react'

import { loopStats, subscribe } from './loop'
import { READY_ATTRIBUTE } from './motion-init'
import { MIN_FPS, type MotionEffect, type MotionSettings, type MotionTier } from './tier'

type MotionContextValue = {
  /** null until the client has read the tier the head script chose. */
  tier: MotionTier | null
  /** Whether an effect may run: false on the off tier and for effects Site Settings disabled. */
  allows: (effect: MotionEffect) => boolean
}

const MotionContext = createContext<MotionContextValue>({ tier: null, allows: () => false })

/** The motion tier and effect switches. Every motion component reads this. */
export function useMotion(): MotionContextValue {
  return useContext(MotionContext)
}

const readTier = (): MotionTier => {
  const tier = document.documentElement.getAttribute('data-tier')
  return tier === 'full' || tier === 'lite' ? tier : 'off'
}

/** How long after mount the frame-rate probe starts, and how long it measures. */
const PROBE_DELAY_MS = 800
const PROBE_MS = 1000

export function MotionProvider({
  settings = {},
  children,
}: {
  settings?: MotionSettings
  children: ReactNode
}) {
  const [tier, setTier] = useState<MotionTier | null>(null)

  useEffect(() => {
    const root = document.documentElement
    const start = readTier()
    root.setAttribute(READY_ATTRIBUTE, '')
    // Read once the head script has run; the tier never changes during render.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing from the DOM the head script wrote
    setTier(start)

    // Read-only stats for tests and the console (the motion e2e tests run on production builds).
    ;(window as unknown as { __silaMotion?: unknown }).__silaMotion = {
      loopStats,
      tier: () => root.getAttribute('data-tier'),
    }

    // Full tier only: if the device can't hold 45 fps for a second, step down to lite.
    if (start !== 'full') return
    let frames = 0
    let unsubscribe: (() => void) | null = null
    const delay = window.setTimeout(() => {
      const t0 = performance.now()
      unsubscribe = subscribe((_dt, now) => {
        frames++
        if (now - t0 < PROBE_MS) return
        unsubscribe?.()
        unsubscribe = null
        const fps = (frames * 1000) / (now - t0)
        if (fps < MIN_FPS && !document.hidden) {
          root.setAttribute('data-tier', 'lite')
          setTier('lite')
        }
      })
    }, PROBE_DELAY_MS)
    return () => {
      window.clearTimeout(delay)
      unsubscribe?.()
    }
  }, [])

  const value = useMemo<MotionContextValue>(() => {
    const disabled = new Set(settings.disabled ?? [])
    return {
      tier,
      allows: (effect) => tier !== null && tier !== 'off' && !disabled.has(effect),
    }
  }, [tier, settings.disabled])

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>
}
