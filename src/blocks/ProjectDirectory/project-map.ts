import { hash } from '@/motion/halftone/util'

/**
 * The square-grid map of India (M11, BLUEPRINT §8.4): the reference's sites grid (home direction
 * A, src/blocks/HeroSitesGrid/sites-grid.ts) grown into a map. Cities sit at their real latitude
 * and longitude; each claims a square of its own, then squares light up around it in proportion
 * to its projects, by the reference's maths; the chosen city's own square turns orange.
 *
 * The field has no outline: a simplified border could misstate India's official boundaries
 * (ADR-0013), and the reference's grid draws none either.
 */

/** The map's extent, in degrees: all of India's mainland and islands. */
export const BOUNDS = { west: 68, east: 97.5, north: 37, south: 6.5 } as const

/**
 * Columns and rows, so each cell is square: the extent is about 0.9 as wide as it is tall at
 * India's middle latitude (cos 21.75° × 29.5° of longitude ÷ 30.5° of latitude).
 */
export const MAP_SIZES = {
  desktop: { cols: 32, rows: 36 },
  mobile: { cols: 18, rows: 20 },
} as const

/** The reference's ceiling on lit squares. */
const MAX_LIT = 125

export type MapCity = {
  /** The city's key in the address (?city=mumbai). */
  key: string
  name: string
  lat: number
  lng: number
  /** Its projects: each lights up to three squares, as a site did in the reference. */
  count: number
}

export type LitSquare = { index: number; city: number; delayMs: number }

export type ProjectMapLayout = {
  cols: number
  rows: number
  lit: LitSquare[]
  /** Each city's own square, which turns orange when the city is chosen (null off the map). */
  accent: (number | null)[]
  /**
   * Each city's place on the map, in percent, and how far its squares reach, in cells: its label
   * sits just past them.
   */
  places: { x: number; y: number; reach: number }[]
}

/** How far a city's squares can reach from it, in cells: the reference's largest radius. */
export const reachOf = (count: number) => 1.2 + count / 9

/** A point's place on the map, 0–1 across and down. */
export function project({ lat, lng }: { lat: number; lng: number }) {
  return {
    x: (lng - BOUNDS.west) / (BOUNDS.east - BOUNDS.west),
    y: (BOUNDS.north - lat) / (BOUNDS.north - BOUNDS.south),
  }
}

/** How far a city may look for a square of its own when its cell is taken, in rings of cells. */
const HOME_RINGS = 3

export function projectMap(cities: MapCity[], mobile: boolean): ProjectMapLayout {
  const { cols: gc, rows: gr } = mobile ? MAP_SIZES.mobile : MAP_SIZES.desktop
  const lit = new Map<number, number>()
  let total = 0

  // First, each city's own square: its cell, or the nearest free one. A small city beside a
  // big one (Pune by Mumbai) would otherwise find every square already lit by its neighbour.
  // It's the square that turns orange when the city is chosen.
  const home = cities.map((city, ci) => {
    const { x, y } = project(city)
    const cx = Math.round(x * gc)
    const cy = Math.round(y * gr)
    for (let ring = 0; ring <= HOME_RINGS; ring++) {
      for (let dy = -ring; dy <= ring; dy++) {
        for (let dx = -ring; dx <= ring; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== ring) continue
          const gx = cx + dx
          const gy = cy + dy
          if (gx < 0 || gy < 0 || gx >= gc || gy >= gr) continue
          const key = gy * gc + gx
          if (lit.has(key)) continue
          lit.set(key, ci)
          total++
          return key
        }
      }
    }
    return null
  })

  // Then the reference's loop: around each city, squares at a hashed angle and a radius that
  // grows with its weight, up to 125 in all, each lit once.
  cities.forEach((city, ci) => {
    const { x: cx, y: cy } = project(city)
    const c = city.count
    for (let t = 0; t < c * 3 && total < MAX_LIT; t++) {
      const a = hash(t, ci, 9) * 6.283
      const r = Math.sqrt(hash(ci, t, 4)) * reachOf(c)
      const gx = Math.round(cx * gc + Math.cos(a) * r)
      const gy = Math.round(cy * gr + Math.sin(a) * r * 0.8)
      if (gx < 0 || gy < 0 || gx >= gc || gy >= gr) continue
      const key = gy * gc + gx
      if (!lit.has(key)) {
        lit.set(key, ci)
        total++
      }
    }
  })

  const entries = [...lit.entries()]
  return {
    cols: gc,
    rows: gr,
    lit: entries.map(([index, city]) => ({ index, city, delayMs: (hash(index, 5) * 4500) | 0 })),
    accent: home,
    places: cities.map((city) => {
      const { x, y } = project(city)
      return { x: x * 100, y: y * 100, reach: reachOf(city.count) }
    }),
  }
}
