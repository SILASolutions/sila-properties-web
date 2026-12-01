import { locales } from '@/i18n/config'

/**
 * A path without its language segment. Pages render under /en/… (the proxy rewrites the address
 * there; ADR-0017), and a pre-rendered page knows only that path, while the address bar shows it
 * at the root: both must mark the same link.
 */
function withoutLocale(path: string): string {
  for (const locale of locales) {
    if (path === `/${locale}`) return '/'
    if (path.startsWith(`/${locale}/`)) return path.slice(locale.length + 1)
  }
  return path
}

/** Whether a nav link points at the current page or one of its children. */
export function isCurrent(href: string, pathname: string | null | undefined): boolean {
  if (!pathname) return false
  const path = href.split('#')[0]?.split('?')[0] ?? ''
  if (!path.startsWith('/')) return false
  const trim = (p: string) => (p.length > 1 && p.endsWith('/') ? p.slice(0, -1) : p)
  const target = trim(path)
  const current = trim(withoutLocale(pathname))
  if (target === '/') return current === '/'
  return current === target || current.startsWith(`${target}/`)
}
