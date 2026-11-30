import { describe, expect, it } from 'vitest'

import { AH, AW, B, erf, evalField, PATTERNS } from './field'
import { drawMask, maskGrid } from './mask'
import { clamp, easeInOut, easeOut, easeSine, hash } from './util'

/** Rounded so the snapshots are stable across engines; 4 decimals is far finer than a pixel. */
const round = (values: Iterable<number>) => Array.from(values, (v) => Math.round(v * 1e4) / 1e4)

describe('halftone maths', () => {
  it('erf matches known values', () => {
    expect(erf(0)).toBeCloseTo(0, 6)
    expect(erf(0.5)).toBeCloseTo(0.5205, 4)
    expect(erf(1)).toBeCloseTo(0.8427, 4)
    expect(erf(-1)).toBeCloseTo(-0.8427, 4)
    expect(erf(3)).toBeCloseTo(1, 4)
  })

  it('B is a blurred box: ~1 inside, ~0 far outside', () => {
    expect(B(50, 0, 100, 5)).toBeCloseTo(1, 4)
    expect(B(500, 0, 100, 5)).toBeCloseTo(0, 6)
    expect(B(0, 0, 100, 5)).toBeCloseTo(0.5, 4)
  })

  it('hash is deterministic and in [0, 1]', () => {
    expect(hash(3, 7)).toBe(hash(3, 7))
    expect(hash(3, 7)).not.toBe(hash(7, 3))
    for (let i = 0; i < 50; i++) {
      const h = hash(i, i * 3, i % 5)
      expect(h).toBeGreaterThanOrEqual(0)
      expect(h).toBeLessThanOrEqual(1)
    }
    expect(round([hash(0, 0), hash(1, 2), hash(5, 9, 3), hash(12, 4, 9)])).toMatchSnapshot()
  })

  it('easings run from 0 to 1', () => {
    for (const ease of [easeInOut, easeOut, easeSine]) {
      expect(ease(0)).toBeCloseTo(0, 6)
      expect(ease(1)).toBeCloseTo(1, 6)
    }
    expect(clamp(2)).toBe(1)
    expect(clamp(-1)).toBe(0)
  })

  it('every pattern peaks near 1 inside the artboard', () => {
    const nc = 48
    const nr = 54
    const ax = new Float32Array(nc).map((_, i) => (i * AW) / (nc - 1))
    const ay = new Float32Array(nr).map((_, j) => (j * AH) / (nr - 1))
    PATTERNS.forEach((pattern, id) => {
      const out = new Float32Array(nc * nr)
      evalField(pattern(0).L, ax, ay, out)
      const max = Math.max(...out)
      expect(max, `pattern ${id}`).toBeGreaterThan(0.4)
      expect(max, `pattern ${id}`).toBeLessThanOrEqual(1)
    })
  })
})

describe('maskGrid', () => {
  // Fixed sizes: a card, a hero and a phone screen, one per pattern.
  const cases = [
    { w: 200, h: 120, pat: 0, pitch: 10 },
    { w: 320, h: 180, pat: 1, pitch: 12 },
    { w: 390, h: 844, pat: 2, pitch: 9 },
    { w: 1440, h: 900, pat: 3, pitch: 18 },
  ] as const

  for (const c of cases) {
    it(`is stable for ${c.w}×${c.h}, pattern ${c.pat}, pitch ${c.pitch}`, () => {
      const g = maskGrid(c.w, c.h, c.pat, c.pitch)
      expect(g.nc).toBe(Math.ceil(c.w / c.pitch) + 1)
      expect(g.nr).toBe(Math.ceil(c.h / c.pitch) + 1)
      expect(g.k.length).toBe(g.nc * g.nr)
      for (const v of g.k) {
        expect(v).toBeGreaterThanOrEqual(0)
        expect(v).toBeLessThanOrEqual(1)
      }
      // A sample plus a checksum: enough to catch a regression (reference-parity.test.ts proves
      // the values themselves against the reference's code).
      const sum = g.k.reduce((total, v) => total + v, 0)
      expect({
        nc: g.nc,
        nr: g.nr,
        acc: g.acc,
        sample: round(g.k.filter((_, i) => i % 97 === 0)),
        sum: Math.round(sum * 100) / 100,
      }).toMatchSnapshot()
    })
  }
})

describe('drawMask', () => {
  /** A canvas context stub that records the squares drawn. */
  const recorder = () => {
    const rects: number[][] = []
    const fills: string[] = []
    const ctx = {
      fillStyle: '',
      beginPath() {},
      rect(x: number, y: number, w: number, h: number) {
        rects.push([x, y, w, h])
      },
      fill() {
        fills.push(String(ctx.fillStyle))
      },
      fillRect(x: number, y: number, w: number, h: number) {
        fills.push(`${String(ctx.fillStyle)} ${[x, y, w, h].map((n) => n.toFixed(2)).join(' ')}`)
      },
    }
    return { ctx: ctx as unknown as CanvasRenderingContext2D, rects, fills }
  }

  const g = maskGrid(200, 120, 0, 10)

  it('draws nothing at 0 and covers every cell at 1', () => {
    const empty = recorder()
    drawMask(empty.ctx, g, 0, 'navy', false)
    expect(empty.rects).toHaveLength(0)
    const full = recorder()
    drawMask(full.ctx, g, 1, 'navy', false)
    expect(full.rects).toHaveLength(g.nc * g.nr)
    // Full squares overlap by a pixel so no seams show.
    expect(full.rects.every(([, , w]) => w === g.pitch + 1)).toBe(true)
  })

  it('shows the accent square only mid-transition', () => {
    const mid = recorder()
    drawMask(mid.ctx, g, 0.5, 'navy', 'orange')
    expect(mid.fills.at(-1)).toMatch(/^orange /)
    const end = recorder()
    drawMask(end.ctx, g, 0.95, 'navy', 'orange')
    expect(end.fills.some((f) => f.startsWith('orange'))).toBe(false)
  })
})
