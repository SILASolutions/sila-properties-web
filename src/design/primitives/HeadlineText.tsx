import type { ReactNode } from 'react'

/**
 * The marks a headline's accent can fall on: a sentence's end. Only one of them on a whole page
 * turns orange (`accent.ts`, ADR-0029).
 */
const MARKS = new Set(['.', '?', '!'])
const DIGIT = /\d/
/** What may follow a closing mark: spaces, and closing quotes or brackets. */
const TAIL = /^[\s"'’”)\]]*$/

/** Whether the character at `i` is one of the marks: a point inside a number isn't. */
function isMark(text: string, i: number): boolean {
  const c = text.charAt(i)
  if (!MARKS.has(c)) return false
  if (c !== '.') return true
  return !(DIGIT.test(text.charAt(i - 1)) && DIGIT.test(text.charAt(i + 1)))
}

/**
 * A headline's text, or one of its lines, with its closing marks set apart so one of them can
 * carry the brand's accent: one orange full stop on a page, falling wherever the words put it
 * (ADR-0022, ADR-0029). A mark that ends the text is flagged `data-end`. The marks are the text's
 * own, so the words stay the CMS's and read the same to a screen reader.
 */
export function HeadlineText({ text }: { text: string }) {
  const parts: ReactNode[] = []
  let run = ''
  for (let i = 0; i < text.length; i++) {
    if (!isMark(text, i)) {
      run += text.charAt(i)
      continue
    }
    if (run) parts.push(run)
    run = ''
    const ends = TAIL.test(text.slice(i + 1))
    parts.push(
      <span key={i} className="punct" data-end={ends ? '' : undefined}>
        {text.charAt(i)}
      </span>,
    )
  }
  if (!parts.length) return text
  if (run) parts.push(run)
  return <>{parts}</>
}
