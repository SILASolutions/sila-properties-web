import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { evalField, PATTERNS, type PatternId } from './field'
import { maskGrid } from './mask'
import { hash } from './util'

/**
 * Proves the port is the reference's maths: the halftone block is lifted from
 * reference/design-reference.html (read only) and run side by side with ours.
 */
type ReferenceMaths = {
  PATTERNS: typeof PATTERNS
  evalField: typeof evalField
  maskGrid: (w: number, h: number, pat: number, pitch: number) => ReturnType<typeof maskGrid>
  hash: typeof hash
}

function loadReference(): ReferenceMaths {
  const html = readFileSync(
    path.resolve(__dirname, '../../../reference/design-reference.html'),
    'utf8',
  )
  const start = html.indexOf('const AW=947.1')
  const end = html.indexOf('function drawMask(')
  if (start < 0 || end < start) throw new Error('Halftone block not found in the reference')
  const source = html.slice(start, end)
  return new Function(
    `${source}; return { PATTERNS, evalField, maskGrid, hash };`,
  )() as ReferenceMaths
}

describe('halftone port matches the reference exactly', () => {
  const ref = loadReference()

  it('hash', () => {
    for (let i = 0; i < 40; i++) expect(hash(i, i * 7, i % 9)).toBe(ref.hash(i, i * 7, i % 9))
  })

  it('every pattern, at several times, evaluates to the same field', () => {
    const nc = 60
    const nr = 70
    const ax = new Float32Array(nc).map((_, i) => i * 17 - 40)
    const ay = new Float32Array(nr).map((_, j) => j * 16 - 30)
    for (let pat = 0; pat < 4; pat++) {
      for (const t of [0, 0.37, 2.5, 8.9]) {
        const ours = new Float32Array(nc * nr)
        const theirs = new Float32Array(nc * nr)
        evalField(PATTERNS[pat]!(t).L, ax, ay, ours)
        ref.evalField(ref.PATTERNS[pat]!(t).L, ax, ay, theirs)
        expect(ours, `pattern ${pat} at t=${t}`).toEqual(theirs)
        expect(PATTERNS[pat]!(t).acc).toEqual(ref.PATTERNS[pat]!(t).acc)
      }
    }
  })

  it('maskGrid', () => {
    for (const [w, h, pat, pitch] of [
      [200, 120, 0, 10],
      [640, 360, 1, 7],
      [390, 844, 2, 9],
      [1440, 900, 3, 18],
    ] as const) {
      const ours = maskGrid(w, h, pat as PatternId, pitch)
      const theirs = ref.maskGrid(w, h, pat, pitch)
      expect(ours.k).toEqual(theirs.k)
      expect(ours.acc).toEqual(theirs.acc)
      expect([ours.nc, ours.nr]).toEqual([theirs.nc, theirs.nr])
    }
  })
})
