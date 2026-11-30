import { describe, expect, it } from 'vitest'

import { fitNote, isHeadline } from './fit'

const measure = { path: 'layout.0.header.title', lines: 2, wide: false, headline: true }

describe('a gentle note when words outgrow their space', () => {
  it('says nothing while a headline keeps to its lines, or grows only to two', () => {
    expect(fitNote(measure, 2)).toBeNull()
    expect(fitNote({ ...measure, lines: 2 }, 1)).toBeNull()
  })

  it('notes a headline that now runs to more lines than it had', () => {
    expect(fitNote({ ...measure, lines: 4 }, 2)).toBe(
      'This headline now runs to 4 lines on this screen; it had 2. Headlines read best short: try fewer words.',
    )
  })

  it('leaves long paragraphs alone', () => {
    expect(fitNote({ ...measure, lines: 9, headline: false }, 3)).toBeNull()
  })

  it('notes a word wider than its column, headline or not', () => {
    expect(fitNote({ ...measure, wide: true, headline: false }, 2)).toMatch(/wider than its column/)
  })

  it('counts headings as headlines', () => {
    document.body.innerHTML = '<h2><span id="t">TITLE</span></h2><p id="p">Text</p>'
    expect(isHeadline(document.getElementById('t')!)).toBe(true)
    expect(isHeadline(document.getElementById('p')!)).toBe(false)
  })
})
