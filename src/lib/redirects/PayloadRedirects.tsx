import { notFound, permanentRedirect } from 'next/navigation'

import { defaultLocale } from '@/i18n/config'
import { pagePaths } from '@/lib/page-paths'
import type { Redirect } from '@/payload-types'

import { getCachedRedirects } from './get-redirects'

type Props = {
  /** Render nothing instead of a 404 when no redirect matches. */
  disableNotFound?: boolean
  /** The path asked for, decoded, as redirects store it ("/projects/altimus-mumbai"). */
  url: string
}

/** A path segment from the address, decoded; a malformed one stays as it came. */
export function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

/**
 * Where a redirect goes: its custom address, or the page it points to at its full path, with its
 * parents' slugs (/services/facilities, not /facilities).
 */
async function targetOf(redirect: Redirect): Promise<string | null> {
  if (redirect.to?.url) return redirect.to.url
  const reference = redirect.to?.reference
  if (reference?.relationTo !== 'pages') return null
  const id = typeof reference.value === 'object' ? reference.value?.id : reference.value
  if (id == null) return null
  return (await pagePaths(id))?.[defaultLocale] ?? null
}

/**
 * Applies redirects managed in the admin (the Redirects collection) during server rendering.
 * They're permanent (308): they move old addresses for good (the old website's, a renamed
 * page's), so search engines carry the old address's standing over to the new one.
 */
export async function PayloadRedirects({ disableNotFound, url }: Props) {
  const redirects = await getCachedRedirects()()
  const match = redirects.find((item) => item.from === url)
  const target = match ? await targetOf(match) : null
  // A redirect to the address it's on would send the browser round in circles.
  if (target && target !== url) permanentRedirect(target)
  if (disableNotFound) return null
  notFound()
}
