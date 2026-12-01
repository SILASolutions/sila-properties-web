import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

/**
 * Static checks for the CLAUDE.md design rules: colours only from tokens.css, no shadows but the
 * dropdown's and the nav's tokens, no rounded corners, no gradient but the signature one, and no class names that Tailwind also defines.
 */
const SRC = path.resolve(__dirname, '..')
const read = (file: string) => readFileSync(file, 'utf8')

const filesUnder = (dir: string, ext: RegExp): string[] =>
  readdirSync(path.join(SRC, dir), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && ext.test(entry.name))
    .map((entry) => path.join(entry.parentPath, entry.name))

const TOKENS = path.join(SRC, 'design/tokens.css')
const designCss = ['design', 'motion'].flatMap((dir) => filesUnder(dir, /\.css$/))
// The share card is drawn by Satori, which reads no CSS variables, so it holds the tokens' own
// values; src/lib/seo/og.test.ts keeps each equal to its token (ADR-0008).
const SATORI_CARD = path.join(SRC, 'design/og-card.tsx')
const componentCode = ['design', 'blocks', 'motion']
  .flatMap((dir) => filesUnder(dir, /\.tsx?$/))
  .filter((file) => !/\.test\.tsx?$/.test(file) && file !== SATORI_CARD)

const COLOUR_LITERAL = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab)\(/i

describe('design tokens', () => {
  const tokens = read(TOKENS)

  it('defines every token CLAUDE.md lists', () => {
    const names = [
      ...['burgundy', 'terracotta', 'clay', 'champagne', 'ivory', 'limestone', 'white'],
      ...['grad-1', 'grad-2', 'grad-3', 'text-2', 'text-3', 'on-dark', 'on-dark-2', 'on-dark-3'],
      ...['rule', 'rule-dark', 'drop-shadow', 'nav-shadow', 'min-text'],
      ...['ease', 'k', 'm', 'mc', 'g', 'font-display'],
    ]
    for (const name of names) expect(tokens).toMatch(new RegExp(`--${name}:`))
  })

  it('uses the SILA Properties palette for the core colours', () => {
    expect(tokens).toMatch(/--limestone: #f7f6f2;/i) // Limestone
    expect(tokens).toMatch(/--ivory: #e0dcd4;/i) // Ivory Stone
    expect(tokens).toMatch(/--burgundy: #2e0200;/i) // Deep Burgundy
    expect(tokens).toMatch(/--terracotta: #701f1e;/i) // Terracotta
    expect(tokens).toMatch(/--clay: #d97843;/i) // Fired Clay
    expect(tokens).toMatch(/--champagne: #c8b7a5;/i) // Champagne
    // The 1920 desktop frame (ADR-0001).
    expect(tokens).toContain('--k: min(calc(100vw / 1920)')
  })
})

describe('design rules', () => {
  it('keeps colour values in tokens.css only', () => {
    const offenders = [...designCss.filter((file) => file !== TOKENS), ...componentCode].filter(
      (file) => COLOUR_LITERAL.test(read(file).replace(/\/\*[\s\S]*?\*\//g, '')),
    )
    expect(offenders).toEqual([])
  })

  it('has no rounded corners, no gradient but the signature one, no shadow but the tokens', () => {
    for (const file of designCss) {
      const css = read(file).replace(/\/\*[\s\S]*?\*\//g, '')
      expect(css, file).not.toMatch(/border-radius/)
      // The one gradient the brand allows: the signature gradient (--grad-*), on the square and
      // the line only.
      for (const line of css.split('\n').filter((l) => l.includes('gradient(')))
        // A photograph may fade to Burgundy at its foot, as the design draws its heroes.
        expect(line, file).toMatch(/var\(--grad-[123]\)|transparent[^;]*var\(--burgundy\)/)
      const shadows = css.match(/box-shadow:[^;]+;/g) ?? []
      for (const shadow of shadows)
        expect(shadow, file).toMatch(/var\(--(drop|nav)-shadow\)|: none;/)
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
