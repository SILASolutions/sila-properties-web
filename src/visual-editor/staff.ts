/**
 * The site's "Edit this page" bar (ADR-0024) shows only to people signed in to the admin. The
 * admin leaves this cookie as a hint that someone is, so visitors' browsers never ask the server
 * who they are; the bar still asks the server before it shows. It holds nothing secret.
 */
export const STAFF_COOKIE = 'sila-staff'

/** Thirty days, as long as a sign-in lasts at most. */
const MAX_AGE = 60 * 60 * 24 * 30

/** Sets or clears the hint, from the admin. */
export function markStaff(signedIn: boolean) {
  const secure = window.location.protocol === 'https:' ? '; secure' : ''
  document.cookie = signedIn
    ? `${STAFF_COOKIE}=1; path=/; max-age=${MAX_AGE}; samesite=lax${secure}`
    : `${STAFF_COOKIE}=; path=/; max-age=0; samesite=lax${secure}`
}

/** Whether the hint is there, on the site. */
export const looksLikeStaff = () =>
  document.cookie.split(';').some((part) => part.trim() === `${STAFF_COOKIE}=1`)

/** What a site page shows, so the bar can open it in the admin. */
export type EditTarget = {
  collection: 'pages' | 'insights' | 'projects' | 'jobs'
  id: number | string
}

/** Where "Edit this page" goes: the visual editor for pages, the form for everything else. */
export const editHref = ({ collection, id }: EditTarget) =>
  collection === 'pages' ? `/admin/visual/${id}` : `/admin/collections/${collection}/${id}`
