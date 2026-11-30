import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { OG_COLOURS, OG_MARK_FILE, ogMark } from './og'

describe('the share image’s colours', () => {
  it('are the tokens’ own values (no new colour)', () => {
    const tokens = readFileSync('src/design/tokens.css', 'utf8')
    const token = (name: string) =>
      tokens.match(new RegExp(String.raw`--${name}:\s*([^;]+);`))?.[1]?.trim()
    expect(OG_COLOURS.ground).toBe(token('burgundy'))
    expect(OG_COLOURS.text).toBe(token('white'))
    expect(OG_COLOURS.accent).toBe(token('clay'))
    // Muted text on dark.
    expect(OG_COLOURS.muted).toBe(token('champagne'))
    expect(OG_COLOURS.rule).toBe(token('rule-dark'))
    // The signature gradient, for the gradient line and the copper square.
    expect(OG_COLOURS.gradient).toEqual([token('grad-1'), token('grad-2'), token('grad-3')])
  })
})

describe('a brand symbol on it', () => {
  it('is nothing for a file without the symbol', () => {
    expect(ogMark('<svg viewBox="0 0 10 10"></svg>')).toBeNull()
  })

  it('draws the card’s mark file in the card’s text colour, at its own proportions', () => {
    const mark = ogMark(readFileSync(`public/brand/${OG_MARK_FILE}`, 'utf8'))
    expect(mark?.ratio).toBeCloseTo(1171.71 / 520.87, 3)
    const svg = Buffer.from(mark!.src.split(',')[1]!, 'base64').toString('utf8')
    expect(svg).toContain(`fill="${OG_COLOURS.text}"`)
    expect(svg).not.toContain('currentColor')
  })
})
