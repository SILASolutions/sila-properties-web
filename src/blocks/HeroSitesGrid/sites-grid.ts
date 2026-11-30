import { hash } from '@/motion/halftone/util'

export type GridCity = {
  name: string
  /** Position across and down the country's outline, 0–1. */
  x: number
  y: number
  /** How many squares light up around it (the reference's site counts, scaled). */
  weight: number
  /** The orange square marks this city (the head office). */
  accent?: boolean
}

export type Square = { lit: false } | { lit: true; delayMs: number; accent: boolean }

export type SitesGridLayout = {
  cols: number
  rows: number
  squares: Square[]
  labels: { name: string; left: string; top: string }[]
}

/**
 * The reference's sites grid (home direction A): squares light up around each city, up to 125
 * in all, with an orange square on the accent city. The maths is the reference's, unchanged;
 * M11 grows it into the project map.
 */
export function sitesGrid(cities: GridCity[], mobile: boolean): SitesGridLayout {
  const gc = mobile ? 18 : 48
  const gr = mobile ? 14 : 27
  const x0 = mobile ? 0 : 0.55
  const xw = mobile ? 1 : 0.42
  const lit = new Map<number, number>()
  let total = 0

  cities.forEach(({ x: cx, y: cy, weight: c }, ci) => {
    for (let t = 0; t < c * 3 && total < 125; t++) {
      const a = hash(t, ci, 9) * 6.283
      const r = Math.sqrt(hash(ci, t, 4)) * (1.2 + c / 9)
      const yy = mobile ? cy : 0.36 + cy * 0.6
      const gx = Math.round((x0 + cx * xw) * gc + Math.cos(a) * r)
      const gy = Math.round(yy * gr + Math.sin(a) * r * 0.8)
      if (gx < 0 || gy < 0 || gx >= gc || gy >= gr) continue
      const key = gy * gc + gx
      if (!lit.has(key)) {
        lit.set(key, ci)
        total++
      }
    }
  })

  const accentCity = cities.findIndex((city) => city.accent)
  const accentKey = [...lit.entries()].find(([, ci]) => ci === accentCity)?.[0]

  const squares: Square[] = Array.from({ length: gc * gr }, (_, i) =>
    lit.has(i)
      ? { lit: true, delayMs: (hash(i, 5) * 4500) | 0, accent: i === accentKey }
      : { lit: false },
  )

  const labels = cities.map(({ name, x, y }) => ({
    name,
    left: `calc(${((x0 + x * xw) * 100).toFixed(1)}% + 12px)`,
    top: `calc(${((mobile ? y : 0.36 + y * 0.6) * 100).toFixed(1)}% + 18px)`,
  }))

  return { cols: gc, rows: gr, squares, labels }
}
