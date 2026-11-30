/**
 * The tile mosaic layout, ported from the reference's `buildTiles` (lines ~1648–1663) with the
 * same maths: the photo is cut into square tiles that shrink and scatter towards one edge, where
 * the odd tile turns orange.
 */
import { hash } from './halftone/util'

export type TileEdge = 'l' | 'r' | 'b'

export type Tile = {
  left: number
  top: number
  size: number
  /** Final scale of the tile. */
  scale: number
  /** Transition delay in ms. */
  delay: number
  accent: boolean
  /** Background offset that shows this tile's part of the photo. */
  bgX: number
  bgY: number
}

export type TileLayout = { tiles: Tile[]; bgWidth: number; bgHeight: number }

/**
 * @param W, H frame size in px
 * @param natural the photo's natural size, or null to stretch to the frame
 * @param focal focal point as fractions (0.5, 0.5 is the centre)
 */
export function layoutTiles(
  W: number,
  H: number,
  cols: number,
  edge: TileEdge,
  natural: [number, number] | null,
  focal: [number, number],
): TileLayout {
  const cs = W / cols
  const rows = Math.ceil(H / cs)
  // Cover fit: fill the frame without distorting, then centre on the focal point.
  const [iw, ih] = natural ?? [W, H]
  const s = Math.max(W / iw, H / ih)
  const bw = iw * s
  const bh = ih * s
  const [fx, fy] = focal
  const ox = (W - bw) * fx
  const oy = (H - bh) * fy
  const tiles: Tile[] = []
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const e = edge === 'r' ? cols - 1 - i : edge === 'l' ? i : 99
      const q = hash(i, j, 3)
      let sc = e < 4 ? [0.16, 0.32, 0.55, 0.8][e]! : 0.965
      if (e < 4 && q < 0.35) sc *= 0.55
      const accent = e === 5 && q > 0.93 && j > 0 && j < rows - 1
      const delay = Math.round(
        ((edge === 'l' ? cols - 1 - i : i) / cols) * 520 + (j / rows) * 260 + q * 260,
      )
      tiles.push({
        left: i * cs,
        top: j * cs,
        size: cs + 0.5,
        scale: sc,
        delay,
        accent,
        bgX: ox - i * cs,
        bgY: oy - j * cs,
      })
    }
  return { tiles, bgWidth: bw, bgHeight: bh }
}

/** Columns: the given count, or 24 on the 1440 frame and 10 on the 390 frame (as the reference). */
export function tileColumns(cols: number | undefined, mobile: boolean, lite: boolean): number {
  const base = cols || (mobile ? 10 : 24)
  // Lite tier: half the tiles. Tiles grow with columns squared, so scale columns by √½.
  return lite ? Math.max(4, Math.round(base * Math.SQRT1_2)) : base
}
