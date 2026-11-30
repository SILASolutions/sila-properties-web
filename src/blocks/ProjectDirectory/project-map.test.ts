import { describe, expect, it } from 'vitest'

import { MAP_SIZES, type MapCity, project, projectMap, reachOf } from './project-map'

const MUMBAI: MapCity = { key: 'mumbai', name: 'Mumbai', lat: 19.076, lng: 72.8777, count: 14 }
const BENGALURU: MapCity = {
  key: 'bengaluru',
  name: 'Bengaluru',
  lat: 12.9716,
  lng: 77.5946,
  count: 6,
}
const NOIDA: MapCity = { key: 'noida', name: 'Noida', lat: 28.5355, lng: 77.391, count: 1 }
const PUNE: MapCity = { key: 'pune', name: 'Pune', lat: 18.5204, lng: 73.8567, count: 1 }

describe('the project map', () => {
  it('places cities by latitude and longitude, north at the top', () => {
    expect(project(MUMBAI).x).toBeCloseTo(0.1654, 3)
    expect(project(MUMBAI).y).toBeCloseTo(0.5877, 3)
    // Noida is north of Bengaluru, so higher up; Bengaluru is east of Mumbai.
    expect(project(NOIDA).y).toBeLessThan(project(BENGALURU).y)
    expect(project(BENGALURU).x).toBeGreaterThan(project(MUMBAI).x)
  })

  it('has square cells on both grids', () => {
    const map = projectMap([MUMBAI], false)
    expect([map.cols, map.rows]).toEqual([MAP_SIZES.desktop.cols, MAP_SIZES.desktop.rows])
    const phone = projectMap([MUMBAI], true)
    expect([phone.cols, phone.rows]).toEqual([MAP_SIZES.mobile.cols, MAP_SIZES.mobile.rows])
  })

  it('lights squares around each city in proportion to its projects, each once, on the grid', () => {
    const map = projectMap([MUMBAI, BENGALURU, NOIDA], false)
    const of = (city: number) => map.lit.filter((square) => square.city === city).length
    expect(of(0)).toBeGreaterThan(of(1))
    expect(of(1)).toBeGreaterThan(of(2))
    expect(of(2)).toBeGreaterThan(0)
    // Its own square, then up to three for each project.
    for (const [ci, city] of [MUMBAI, BENGALURU, NOIDA].entries()) {
      expect(of(ci)).toBeLessThanOrEqual(city.count * 3 + 1)
    }
    const indexes = map.lit.map((square) => square.index)
    expect(new Set(indexes).size).toBe(indexes.length)
    for (const index of indexes) expect(index).toBeLessThan(map.cols * map.rows)
    // Each square lies within its city's reach (the reference's radius), rounded to the grid.
    for (const square of map.lit) {
      const city = [MUMBAI, BENGALURU, NOIDA][square.city]!
      const { x, y } = project(city)
      const dx = (square.index % map.cols) - x * map.cols
      const dy = Math.floor(square.index / map.cols) - y * map.rows
      expect(Math.hypot(dx, dy)).toBeLessThanOrEqual(reachOf(city.count) + 1)
    }
  })

  it('never lights more than the reference’s 125 squares', () => {
    const busy = Array.from({ length: 12 }, (_, i) => ({
      ...MUMBAI,
      key: `c${i}`,
      lat: 10 + i * 2,
      lng: 70 + i * 2,
      count: 40,
    }))
    expect(projectMap(busy, false).lit.length).toBeLessThanOrEqual(125)
  })

  it('gives each city a square of its own at its place, for the orange; none off the map', () => {
    const london = { key: 'london', name: 'London', lat: 51.5, lng: -0.12, count: 3 }
    const map = projectMap([MUMBAI, london], false)
    const { x, y } = project(MUMBAI)
    expect(map.accent[0]).toBe(Math.round(y * map.rows) * map.cols + Math.round(x * map.cols))
    expect(map.lit.find((square) => square.index === map.accent[0])?.city).toBe(0)
    expect(map.accent[1]).toBeNull()
  })

  it('keeps a small city beside a big one on the map (Pune by Mumbai)', () => {
    for (const mobile of [false, true]) {
      const map = projectMap([MUMBAI, PUNE], mobile)
      expect(map.accent[1]).not.toBeNull()
      expect(map.accent[1]).not.toBe(map.accent[0])
      expect(map.lit.find((square) => square.index === map.accent[1])?.city).toBe(1)
    }
  })

  it('draws the same map every time', () => {
    expect(projectMap([MUMBAI, BENGALURU], true)).toEqual(projectMap([MUMBAI, BENGALURU], true))
  })
})
