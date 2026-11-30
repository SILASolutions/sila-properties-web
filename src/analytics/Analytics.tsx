'use client'

import { useEffect, useRef, useSyncExternalStore } from 'react'

import { ANALYTICS_COOKIES, readConsent } from '@/lib/consent'
import { sectionName, useSnap } from '@/scroll/SnapScroller'

import { consentSnapshot, subscribeConsent, unknownConsent } from './consent-store'
import { type AnalyticsEvent, DOWNLOAD_EVENTS, fileName, track } from './track'

type AnalyticsWindow = Window & {
  dataLayer?: unknown[]
  gtag?: (...args: unknown[]) => void
  clarity?: ((...args: unknown[]) => void) & { q?: unknown[] }
} & Record<string, unknown>

const script = (src: string) => {
  const element = document.createElement('script')
  element.async = true
  element.src = src
  document.head.appendChild(element)
}

/** GA4, as Google's own snippet sets it up. `debug` shows this browser in GA4's DebugView. */
function loadGa(id: string, debug: boolean) {
  const w = window as unknown as AnalyticsWindow
  w.dataLayer = w.dataLayer ?? []
  // gtag queues the arguments object itself, which gtag.js reads once it loads.
  w.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params -- the queue holds arguments objects
    w.dataLayer!.push(arguments)
  }
  w.gtag('js', new Date())
  w.gtag('config', id, debug ? { debug_mode: true } : {})
  script(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`)
}

/** Microsoft Clarity, as its own snippet sets it up, told the visitor has consented. */
function loadClarity(id: string) {
  const w = window as unknown as AnalyticsWindow
  if (!w.clarity) {
    const queue: unknown[] = []
    const clarity = Object.assign(
      function clarity() {
        // eslint-disable-next-line prefer-rest-params -- Clarity's queue holds arguments objects
        queue.push(arguments)
      },
      { q: queue },
    )
    w.clarity = clarity
  }
  script(`https://www.clarity.ms/tag/${encodeURIComponent(id)}`)
  w.clarity!('consent')
}

/**
 * Vercel Web Analytics and Speed Insights (BLUEPRINT §11: the field LCP, CLS and INP budgets).
 * Only on Vercel, which serves their scripts and collects from this site's own address, and only
 * after consent like the rest. Their code loads on demand, outside the first-load budget.
 */
function loadVercel() {
  void import('@vercel/analytics').then(({ inject }) =>
    inject({ mode: 'production', debug: false, framework: 'next' }),
  )
  void import('@vercel/speed-insights').then(({ injectSpeedInsights }) =>
    injectSpeedInsights({ debug: false, framework: 'next' }),
  )
}

/** Consent withdrawn: stop sending, and clear the cookies analytics left behind. */
function forget(ga4Id: string | null | undefined) {
  const w = window as unknown as AnalyticsWindow
  if (ga4Id) w[`ga-disable-${ga4Id}`] = true
  w.clarity?.('consent', false)
  const host = window.location.hostname
  const domains = ['', host, `.${host.split('.').slice(-2).join('.')}`]
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0]!.trim()
    if (!ANALYTICS_COOKIES.test(name)) continue
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/${domain ? `; Domain=${domain}` : ''}`
    }
  }
}

/**
 * Analytics (M12, BLUEPRINT §10): GA4, Microsoft Clarity and, on Vercel, Vercel's Web Analytics
 * and Speed Insights (M13), loaded only once the visitor has allowed analytics, and never before
 * (no request leaves for them until then). With `?ga_debug` in the address, GA4 shows this
 * browser in DebugView. Withdrawing consent clears their cookies and starts the page afresh
 * without them. The events:
 * - cta_click and download, from clicks anywhere on the page;
 * - scroll_section_view, from the snap scroller (CLAUDE.md: never from scroll events);
 * - lead_submit and apply_submit, from the forms themselves (src/analytics/track.ts).
 */
export function Analytics({
  ga4Id,
  clarityId,
  vercel = false,
}: {
  ga4Id?: string | null
  clarityId?: string | null
  /** On a Vercel deployment: Web Analytics and Speed Insights load with the others. */
  vercel?: boolean
}) {
  const cookie = useSyncExternalStore(subscribeConsent, consentSnapshot, unknownConsent)
  const allowed = cookie !== null && readConsent(cookie)?.analytics === true
  const loaded = useRef(false)
  const { subscribe } = useSnap()

  useEffect(() => {
    if (allowed && !loaded.current) {
      loaded.current = true
      const debug = new URLSearchParams(window.location.search).has('ga_debug')
      if (ga4Id) loadGa(ga4Id, debug)
      if (clarityId) loadClarity(clarityId)
      if (vercel) loadVercel()
    } else if (!allowed && loaded.current) {
      forget(ga4Id)
      window.location.reload()
    }
  }, [allowed, ga4Id, clarityId, vercel])

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null
      if (!target) return
      const download = target.closest<HTMLAnchorElement>('a[href*="/api/download"]')
      if (download) {
        // A download may name its own event and what it's for (a brochure, its project).
        const named = download.dataset.event as AnalyticsEvent | undefined
        track(named && DOWNLOAD_EVENTS.includes(named) ? named : 'download', {
          file_name: fileName(download.href),
          link_url: download.href,
          item: download.dataset.eventItem || undefined,
        })
        return
      }
      const cta = target.closest<HTMLElement>('[data-cta]')
      if (cta) {
        track('cta_click', {
          label: cta.textContent?.trim() ?? '',
          link_url: cta instanceof HTMLAnchorElement ? cta.href : undefined,
        })
      }
    }
    // Capturing, so a click that navigates away is counted before it leaves.
    document.addEventListener('click', onClick, { capture: true })
    return () => document.removeEventListener('click', onClick, { capture: true })
  }, [])

  useEffect(
    () =>
      subscribe((event) => {
        if (event.type !== 'settle' || event.index === event.previous) return
        track('scroll_section_view', {
          section_index: event.index,
          section_name: sectionName() ?? undefined,
        })
      }),
    [subscribe],
  )

  return null
}
