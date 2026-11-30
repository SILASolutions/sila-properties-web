/**
 * The site's analytics events (M12, BLUEPRINT §10). They go to GA4 only once the visitor has
 * allowed analytics: before that there's no gtag to send them with, so they're dropped, never
 * queued for later.
 */
export type AnalyticsEvent =
  | 'lead_submit'
  | 'apply_submit'
  | 'download'
  | 'cta_click'
  | 'scroll_section_view'
  // An enquiry with a preferred visit date, and a project's brochure (SILA Properties, ADR-0008).
  | 'visit_request'
  | 'brochure_download'

/** The events a download link may name for itself (`data-event`); any other is a `download`. */
export const DOWNLOAD_EVENTS: readonly AnalyticsEvent[] = ['download', 'brochure_download']

export type EventParams = Record<string, string | number | undefined>

type Gtag = (command: 'event', name: AnalyticsEvent, params: EventParams) => void

export function track(event: AnalyticsEvent, params: EventParams = {}) {
  if (typeof window === 'undefined') return
  const gtag = (window as { gtag?: Gtag }).gtag
  gtag?.('event', event, params)
}

/** A download's file name, from its address (/api/download-files/file/<name>?release=…). */
export function fileName(href: string) {
  try {
    const path = new URL(href, 'http://site.invalid').pathname
    return decodeURIComponent(path.split('/').filter(Boolean).at(-1) ?? '')
  } catch {
    return ''
  }
}
