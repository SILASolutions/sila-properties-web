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
    // Muted text on dark is Urban Sage (ADR-0025).
    expect(OG_COLOURS.muted).toBe(token('sage'))
    expect(OG_COLOURS.rule).toBe(token('c-rule'))
  })
})

describe('the division marks on it', () => {
  const svgOf = (kind: string) => {
    const mark = ogMark(readFileSync(`public/brand/mark-${kind}.svg`, 'utf8'))
    expect(mark, kind).not.toBeNull()
    return { ...mark!, svg: Buffer.from(mark!.src.split(',')[1]!, 'base64').toString() }
  }

  it('are each file’s own shapes, drawn cotton with no references left', () => {
    for (const kind of ['ifm', 'adv', 'mhe', 'tech', 'ffs']) {
      const { svg, ratio } = svgOf(kind)
      const file = readFileSync(`public/brand/mark-${kind}.svg`, 'utf8')
      const paths = (text: string) => text.match(/<path\b/g)?.length ?? 0
      expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="[\d. ]+"/)
      // Every shape of the symbol, and none of the file's own preview outside it.
      expect(paths(svg)).toBe(paths(file.slice(0, file.indexOf('</symbol>'))))
      expect(svg).not.toMatch(/currentColor|var\(|<use|<symbol/)
      expect(svg).toContain(OG_COLOURS.cotton)
      expect(ratio).toBeGreaterThan(1)
    }
  })

  it('keep their orange part orange', () => {
    for (const kind of ['ifm', 'adv', 'mhe']) expect(svgOf(kind).svg).toContain(OG_COLOURS.orange)
  })

  it('are nothing for a file without the symbol', () => {
    expect(ogMark('<svg viewBox="0 0 10 10"></svg>')).toBeNull()
  })
})
