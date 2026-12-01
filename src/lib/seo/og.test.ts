import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { OG_COLOURS, ogMark } from './og'

describe('the share image’s colours', () => {
  it('are the tokens’ own values (no new colour)', () => {
    const tokens = readFileSync('src/design/tokens.css', 'utf8')
    const token = (name: string) =>
      tokens.match(new RegExp(String.raw`--${name}:\s*([^;]+);`))?.[1]?.trim()
    expect(OG_COLOURS.ink).toBe(token('burgundy'))
    expect(OG_COLOURS.cotton).toBe(token('limestone'))
    expect(OG_COLOURS.orange).toBe(token('clay'))
    // Muted text on dark.
    expect(OG_COLOURS.muted).toBe(token('champagne'))
    expect(OG_COLOURS.rule).toBe(token('rule-dark'))
  })
})

describe('a brand symbol on it', () => {
  it('is nothing for a file without the symbol', () => {
    expect(ogMark('<svg viewBox="0 0 10 10"></svg>')).toBeNull()
  })
})
