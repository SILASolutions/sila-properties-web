/**
 * The reference was one page with a route per hash (/#about, /#facilities). Links to those still
 * exist, so the home page carries a tiny script that sends a known hash to its page (M12,
 * BLUEPRINT §10): /#about → /about, /#facilities → /services/facilities. A route is a page's
 * slug, so the map is the pages' own; an unknown hash stays on the home page, as it did in the
 * reference.
 */
export type HashRoutes = Record<string, string>

/** Each page's slug (the last part of its English path) and its path in this language. */
export function hashRoutes(pages: { english: string; local: string }[]): HashRoutes {
  const routes: HashRoutes = {}
  for (const { english, local } of pages) {
    const slug = english.split('/').filter(Boolean).at(-1)
    if (slug && !(slug in routes)) routes[slug] = local
  }
  return routes
}

/** The script: runs as the page is read, before anything is drawn. */
export const legacyHashScript = (routes: HashRoutes) =>
  `(function(m){var h=location.hash.slice(1);if(h&&Object.prototype.hasOwnProperty.call(m,h))location.replace(m[h])})(${JSON.stringify(
    routes,
  ).replace(/</g, '\\u003c')})`
