import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

/**
 * Static checks for the CLAUDE.md design rules: colours only from tokens.css, no shadows outside
 * dropdowns, no rounded corners or gradients, and no class names that Tailwind also defines.
 */
const SRC = path.resolve(__dirname, '..')
const read = (file: string) => readFileSync(file, 'utf8')

const filesUnder = (dir: string, ext: RegExp): string[] =>
  readdirSync(path.join(SRC, dir), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && ext.test(entry.name))
    .map((entry) => path.join(entry.parentPath, entry.name))

const TOKENS = path.join(SRC, 'design/tokens.css')
const designCss = ['design', 'motion'].flatMap((dir) => filesUnder(dir, /\.css$/))
const componentCode = ['design', 'blocks', 'motion']
  .flatMap((dir) => filesUnder(dir, /\.tsx?$/))
  .filter((file) => !/\.test\.tsx?$/.test(file))

const COLOUR_LITERAL = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab)\(/i

describe('design tokens', () => {
  const tokens = read(TOKENS)

  it('defines every token CLAUDE.md lists', () => {
    const names = [
      ...['cotton', 'ivory', 'ink', 'navy', 'navy-2', 'orange', 'white', 'sage'],
      ...['ink-2', 'rule', 'c-2', 'c-rule', 'navy-3', 'navy-4', 'c-grid', 'c-track'],
      ...['c-off', 'c-off-2', 'c-ph', 'cotton-line', 'cotton-hover', 'drop-shadow'],
      ...['ease', 'k', 'm', 'g', 'font-display'],
    ]
    for (const name of names) expect(tokens).toMatch(new RegExp(`--${name}:`))
  })

  it('uses the SILA Properties palette for the core colours', () => {
    expect(tokens).toMatch(/--cotton: #f7f6f2;/i) // Limestone
    expect(tokens).toMatch(/--ivory: #e0dcd4;/i) // Ivory Stone
    expect(tokens).toMatch(/--ink: #2e0200;/i) // Deep Burgundy
    expect(tokens).toMatch(/--navy: #701f1e;/i) // Terracotta
    expect(tokens).toMatch(/--orange: #d97843;/i) // Fired Clay
    expect(tokens).toMatch(/--sage: #c8b7a5;/i) // Champagne
  })
})

describe('design rules', () => {
  it('keeps colour values in tokens.css only', () => {
    const offenders = [...designCss.filter((file) => file !== TOKENS), ...componentCode].filter(
      (file) => COLOUR_LITERAL.test(read(file).replace(/\/\*[\s\S]*?\*\//g, '')),
    )
    expect(offenders).toEqual([])
  })

  it('has no rounded corners, gradients or shadows besides the dropdown token', () => {
    for (const file of designCss) {
      const css = read(file).replace(/\/\*[\s\S]*?\*\//g, '')
      expect(css, file).not.toMatch(/border-radius|gradient\(/)
      const shadows = css.match(/box-shadow:[^;]+;/g) ?? []
      for (const shadow of shadows) expect(shadow, file).toMatch(/var\(--drop-shadow\)/)
    }
  })

  it("doesn't define classes that Tailwind utilities would override", () => {
    // Component styles live in @layer components, so a utility of the same name wins (that is
    // how `.inline` once broke the nav). Any of these would be a trap.
    const utilities = [
      'inline',
      'block',
      'flex',
      'grid',
      'hidden',
      'contents',
      'table',
      'static',
      'fixed',
      'absolute',
      'relative',
      'sticky',
      'visible',
      'invisible',
      'collapse',
      'truncate',
      'italic',
      'underline',
      'uppercase',
      'container',
      'isolate',
      'grow',
      'shrink',
      'border',
      'outline',
      'transition',
      'transform',
      'filter',
      'ring',
      'sr-only',
    ]
    for (const file of designCss) {
      const css = read(file)
      for (const name of utilities) {
        expect(css, `${file} defines .${name}`).not.toMatch(new RegExp(`\\.${name}(?![\\w-])`, 'm'))
      }
    }
  })
})
