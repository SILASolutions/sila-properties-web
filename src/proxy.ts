import { type NextRequest, NextResponse } from 'next/server'

import { defaultLocale } from '@/i18n/config'
import {
  ATTRIBUTION_COOKIE,
  ATTRIBUTION_MAX_AGE,
  encodeAttribution,
  firstTouch,
} from '@/lib/forms/attribution'

/**
 * Pages render from app/(site)/[locale], and the site is in English only, at the root
 * (ADR-0017), so every page path is rewritten to the English segment:
 *
 * - `/en/...` redirects to the unprefixed path, so each page has one address.
 * - The retired Hindi addresses (`/hi/...`) redirect to the English page at the same path.
 * - The first landing that tells where a visitor came from (UTM tags, or another site's
 *   referrer) is kept for 90 days, for the leads they send (M8, src/lib/forms/attribution.ts).
 * - Old websites' page addresses (`about-us.html`, `services.php` …) reach the pages too, so
 *   Admin → Redirects can send them on; any not redirected get the site's own 404.
 */
const RETIRED = ['hi']

/** Keeps the first touch, on whichever response the visit gets (a redirect included). */
function withFirstTouch(request: NextRequest, response: NextResponse) {
  if (request.cookies.has(ATTRIBUTION_COOKIE)) return response
  const touch = firstTouch(request.nextUrl, request.headers.get('referer'))
  if (touch) {
    response.cookies.set(ATTRIBUTION_COOKIE, encodeAttribution(touch), {
      path: '/',
      maxAge: ATTRIBUTION_MAX_AGE,
      sameSite: 'lax',
      httpOnly: true,
      secure: request.nextUrl.protocol === 'https:',
    })
  }
  return response
}

export function proxy(request: NextRequest) {
  return withFirstTouch(request, route(request))
}

/** A search engine's verification file, served from public/ as it is. */
const VERIFICATION_FILE = /^\/google[0-9a-z]+\.html$/i

function route(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl
  if (VERIFICATION_FILE.test(pathname)) return NextResponse.next()
  const firstSegment = pathname.split('/')[1] ?? ''

  if (firstSegment === defaultLocale || RETIRED.includes(firstSegment)) {
    const url = request.nextUrl.clone()
    url.pathname = pathname.slice(firstSegment.length + 1) || '/'
    return NextResponse.redirect(url, 308)
  }

  const url = request.nextUrl.clone()
  url.pathname = `/${defaultLocale}${pathname === '/' ? '' : pathname}`
  return NextResponse.rewrite(url)
}

export const config = {
  matcher: [
    // Pages: skip the admin, API routes, Next.js internals and anything with a file extension.
    '/((?!admin|api|_next|.*\\..*).*)',
    // Old websites' page addresses, for redirects.
    '/((?!admin|api|_next).*\\.(?:html?|php|aspx?|jsp|cfm))',
  ],
}
