import Link from 'next/link'
import type { Payload } from 'payload'

import { Wordmark } from '@/design/primitives/Wordmark'

/**
 * The admin's own marks, in place of Payload's: the SILA Solutions main lock-up (A, stacked) on
 * the sign-in screens, as the brand sets it in centred layouts (ADR-0025), Deep Blue in the light
 * theme and white in the dark, named from Site Settings (the company name never comes from code,
 * CLAUDE.md design rule 7); and the site icon, the brand's orange square, in the nav.
 */
export async function AdminLogo({ payload }: { payload?: Payload }) {
  const settings = payload
    ? await payload.findGlobal({ slug: 'site-settings', depth: 0 }).catch(() => null)
    : null
  return (
    <div className="admin-logo">
      <Wordmark variant="stacked" label={settings?.siteName ?? undefined} />
    </div>
  )
}

export function AdminIcon() {
  return (
    // The site icon file (src/app/icon.svg), decorative beside the nav's own labels.
    // eslint-disable-next-line @next/next/no-img-element
    <img className="admin-icon" src="/icon.svg" alt="" width={24} height={24} />
  )
}

/** The help centre, from the admin's nav (ADR-0023). */
export function HelpCentreLink() {
  return (
    <Link className="nav__link" href="/admin/help">
      <span className="nav__link-label">Help centre</span>
    </Link>
  )
}

/** A link from the admin's nav to the live site, in a new tab, styled as the nav's own links. */
export function ViewSite() {
  return (
    <a className="nav__link" href="/" target="_blank" rel="noopener noreferrer">
      <span className="nav__link-label">View the site ↗</span>
    </a>
  )
}
