import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

/**
 * The site icon is the brand's copper square on the Deep Burgundy ground, in the tokens' own
 * values, with clear space around the square equal to its own width (the brand's rule).
 */
describe('the site icon', () => {
  const tokens = readFileSync(path.resolve(__dirname, '../design/tokens.css'), 'utf8')
  const icon = readFileSync(path.resolve(__dirname, 'icon.svg'), 'utf8')
  const token = (name: string) => tokens.match(new RegExp(`--${name}: (#[0-9a-f]{6});`, 'i'))?.[1]

  it('draws the square in the brand gradient on the burgundy ground', () => {
    expect(icon.toLowerCase()).toContain(`fill="${token('burgundy')}"`)
    expect(icon.toLowerCase()).toContain(`stop-color="${token('clay')}"`)
    expect(icon.toLowerCase()).toContain(`stop-color="${token('terracotta')}"`)
  })

  it('leaves the square clear space as wide as itself', () => {
    expect(icon).toContain('viewBox="0 0 48 48"')
    expect(icon).toContain('<rect x="16" y="16" width="16" height="16"')
  })

  it('has no rounded corners', () => {
    expect(icon).not.toMatch(/\brx=|\bry=/)
  })
})
