/**
 * A visitor's consent to cookies (M12, BLUEPRINT §10; DPDP Act 2023), kept in a first-party
 * cookie for six months, after which the banner asks again. Necessary cookies need no consent;
 * analytics and marketing each need their own. Nothing that needs consent loads before it.
 */
export const CONSENT_COOKIE = 'sila-consent'

/** Raised when what the banner asks changes, so every visitor is asked again. */
export const CONSENT_VERSION = 1

/** Six months, in seconds. */
export const CONSENT_MAX_AGE = 182 * 24 * 60 * 60

export type Choice = { analytics: boolean; marketing: boolean }
export type Consent = Choice & { version: number; at: string }

/** The consent a `document.cookie` string holds, or null when the visitor hasn't chosen. */
export function readConsent(cookies: string): Consent | null {
  const prefix = `${CONSENT_COOKIE}=`
  const raw = cookies
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix))
    ?.slice(prefix.length)
  if (!raw) return null
  try {
    const value = JSON.parse(decodeURIComponent(raw)) as Partial<Consent>
    if (value.version !== CONSENT_VERSION) return null
    return {
      version: CONSENT_VERSION,
      analytics: value.analytics === true,
      marketing: value.marketing === true,
      at: typeof value.at === 'string' ? value.at : '',
    }
  } catch {
    return null
  }
}

/** The cookie that records a choice, for `document.cookie`. */
export function consentCookie(choice: Choice, now = new Date(), secure = true): string {
  const value: Consent = { version: CONSENT_VERSION, ...choice, at: now.toISOString() }
  return [
    `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(value))}`,
    `Max-Age=${CONSENT_MAX_AGE}`,
    'Path=/',
    'SameSite=Lax',
    ...(secure ? ['Secure'] : []),
  ].join('; ')
}

/** The cookies analytics leave behind, cleared when consent is withdrawn (GA4 and Clarity). */
export const ANALYTICS_COOKIES = /^(_ga(_.*)?|_gid|_clck|_clsk|CLID|MUID)$/
