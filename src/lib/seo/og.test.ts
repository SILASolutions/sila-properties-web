import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { OG_COLOURS, ogMark } from './og'

describe('the share image’s colours', () => {
  it('are the tokens’ own values (no new colour)', () => {
    const tokens = readFileSync('src/design/tokens.css', 'utf8')
    const token = (name: string) =>
      tokens.match(new RegExp(String.raw`--${name}:\s*([^;]+);`))?.[1]?.trim()
    expect(OG_COLOURS.ink).toBe(token('ink'))
    expect(OG_COLOURS.cotton).toBe(token('cotton'))
    expect(OG_COLOURS.orange).toBe(token('orange'))
    // Muted text on dark.
    expect(OG_COLOURS.muted).toBe(token('sage'))
    expect(OG_COLOURS.rule).toBe(token('c-rule'))
  })
})

describe('a brand symbol on it', () => {
  it('is nothing for a file without the symbol', () => {
    expect(ogMark('<svg viewBox="0 0 10 10"></svg>')).toBeNull()
  })
})
