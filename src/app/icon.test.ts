import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

/** The site icon is the brand's orange square on the ink ground, in the tokens' own values. */
describe('the site icon', () => {
  const tokens = readFileSync(path.resolve(__dirname, '../design/tokens.css'), 'utf8')
  const icon = readFileSync(path.resolve(__dirname, 'icon.svg'), 'utf8')
  const token = (name: string) => tokens.match(new RegExp(`--${name}: (#[0-9a-f]{6});`, 'i'))?.[1]

  it('draws in the ink and orange tokens', () => {
    expect(icon).toContain(`fill="${token('ink')}"`)
    expect(icon).toContain(`fill="${token('orange')}"`)
  })

  it('has no rounded corners (CLAUDE.md design rule 3)', () => {
    expect(icon).not.toMatch(/\brx=|\bry=/)
  })
})
