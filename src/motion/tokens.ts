/**
 * Canvas code needs colour strings; it reads them from the design tokens at runtime, so a token
 * change reaches every canvas (CLAUDE.md design rule 1).
 */
export type ColourToken = 'limestone' | 'ivory' | 'burgundy' | 'terracotta' | 'clay' | 'white'

export function readToken(token: ColourToken): string {
  return getComputedStyle(document.documentElement).getPropertyValue(`--${token}`).trim()
}

/** The ground an element sits on: burgundy in a dark section, ivory or limestone otherwise. */
export function groundOf(el: Element): ColourToken {
  const host = el.closest('.dark, .ivory, .limestone')
  if (host?.classList.contains('dark')) return 'burgundy'
  return host?.classList.contains('ivory') ? 'ivory' : 'limestone'
}

/**
 * Fits a canvas to its box at the device pixel ratio (capped), as the reference's `fitCanvas`.
 * A hidden canvas has no box of its own: pass the box it will cover.
 */
export function fitCanvas(
  c: HTMLCanvasElement,
  maxDpr = 2,
  box: { width: number; height: number } = c.getBoundingClientRect(),
) {
  const r = box
  const d = Math.min(window.devicePixelRatio || 1, maxDpr)
  c.width = Math.max(1, Math.round(r.width * d))
  c.height = Math.max(1, Math.round(r.height * d))
  const ctx = c.getContext('2d')!
  ctx.setTransform(d, 0, 0, d, 0, 0)
  return { w: r.width, h: r.height, ctx }
}
