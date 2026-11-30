/** Helpers from the reference (lines ~1463–1467), unchanged. */

/** Deterministic noise in [0, 1] for grid cell (i, j) and seed s. */
export const hash = (i: number, j: number, s = 0): number => {
  let h = (i * 374761393 + j * 668265263 + s * 982451653) | 0
  h = (h ^ (h >>> 13)) * 1274126177
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}

export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v)

export const easeInOut = (p: number): number =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2

export const easeOut = (p: number): number => 1 - Math.pow(1 - p, 3)

export const easeSine = (p: number): number => -(Math.cos(Math.PI * p) - 1) / 2
