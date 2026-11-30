import { type Choice, CONSENT_COOKIE, consentCookie } from '@/lib/consent'

/**
 * The consent cookie, as the banner and the analytics loader watch it (M12): they subscribe with
 * useSyncExternalStore, and a choice tells them both. The footer's "Cookie settings" asks the
 * banner to open with CONSENT_OPEN.
 */
const CONSENT_CHANGED = 'sila:consent'
export const CONSENT_OPEN = 'sila:consent-open'
/** Clicking an element with this attribute opens the banner's settings (the footer's link). */
export const CONSENT_OPEN_ATTRIBUTE = 'data-consent-open'

export function subscribeConsent(notify: () => void) {
  window.addEventListener(CONSENT_CHANGED, notify)
  return () => window.removeEventListener(CONSENT_CHANGED, notify)
}

/** Just the consent cookie ("" before a choice), so other cookies changing never re-renders. */
export const consentSnapshot = () =>
  document.cookie
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${CONSENT_COOKIE}=`)) ?? ''

/** On the server, and before hydration: unknown, so nothing that depends on it renders yet. */
export const unknownConsent = () => null

export function saveConsent(choice: Choice) {
  document.cookie = consentCookie(choice, new Date(), window.location.protocol === 'https:')
  window.dispatchEvent(new Event(CONSENT_CHANGED))
}
