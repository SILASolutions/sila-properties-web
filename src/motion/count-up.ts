/**
 * Count-up for figures, ported from the reference's `countUp` and the rule `tagReveal` uses to
 * pick figures (lines ~1732–1736).
 */
import { easeOut } from './halftone/util'
import { tween } from './loop'

const PARTS = /^([^\d]*)([\d,]+)(\D*)$/

/**
 * Whether a figure counts up: it has digits, isn't a range ("30 to 40%") and isn't a year.
 * Figures with any other shape ("INR 25,000 Cr+" counts; "2014" doesn't) follow the same test.
 */
export function countable(value: string): boolean {
  const s = value.trim()
  return /\d/.test(s) && !/ to /.test(s) && !/^(19|20)\d\d$/.test(s) && PARTS.test(s)
}

/**
 * Counts the element's text from 0 to its value over 1.5s. It rewrites the existing text node
 * rather than replacing it, so React's reference to the node stays valid.
 */
export function countUp(el: HTMLElement, signal?: AbortSignal): Promise<void> {
  const node = el.firstChild
  if (!node || node.nodeType !== Node.TEXT_NODE) return Promise.resolve()
  const text = node.nodeValue?.trim() ?? ''
  const m = text.match(PARTS)
  if (!m) return Promise.resolve()
  const [, prefix = '', digits = '', suffix = ''] = m
  const n = Number(digits.replace(/,/g, ''))
  const grouped = digits.includes(',')
  const format = (v: number) => prefix + (grouped ? v.toLocaleString('en-US') : String(v)) + suffix
  return tween(1500, (p) => (node.nodeValue = format(Math.round(n * easeOut(p)))), { signal }).then(
    () => {
      node.nodeValue = text
    },
  )
}
