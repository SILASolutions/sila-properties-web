'use client'

import { type CSSProperties, useEffect, useRef, useState } from 'react'

import { cssVars } from '@/lib/css-vars'
import { cx } from '@/lib/cx'

import { subscribe } from './loop'
import { motionOff } from './motion-scope'
import { useMotion } from './MotionProvider'
import { createPulls, cropOf, pull, scaleFor } from './tile-cursor'
import { layoutTiles, type TileEdge, tileColumns, type TileLayout } from './tiles'
import { fitCanvas, readToken } from './tokens'

type TileMosaicProps = {
  /** Image URL (a Payload media URL). */
  src: string
  /** Optional image for the 390 frame. */
  srcMobile?: string
  /** The edge where the photo dissolves into squares. */
  edge?: TileEdge
  /** Columns of tiles; defaults to 24 (10 on the 390 frame). */
  cols?: number
  /** Focal point as fractions; [0.5, 0.5] is the centre. */
  focal?: [number, number]
  /** Describes the photo (required alt text). */
  label: string
  className?: string
  style?: CSSProperties
}

/** A mouse or trackpad (the tiles follow a cursor; touch screens keep the still mosaic). */
const FINE_POINTER = '(hover: hover) and (pointer: fine)'

/** Each photo loaded once: its size lays the tiles out, and the cursor's canvas draws from it. */
const photos = new Map<string, Promise<HTMLImageElement | null>>()
const loadPhoto = (src: string) => {
  let photo = photos.get(src)
  if (!photo) {
    photo = new Promise((resolve) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => resolve(null)
      img.src = src
    })
    photos.set(src, photo)
  }
  return photo
}
const naturalSize = async (src: string): Promise<[number, number] | null> => {
  const img = await loadPhoto(src)
  return img ? [img.naturalWidth, img.naturalHeight] : null
}

/**
 * A photo assembled from square tiles that dissolve into the halftone grid at one edge (the
 * reference's `.tm`). Tiles grow into place once the mosaic is 12% in view. Size the frame with
 * a class or style; the tiles fill it.
 */
export function TileMosaic({
  src,
  srcMobile,
  edge = 'r',
  cols,
  focal = [0.5, 0.5],
  label,
  className,
  style,
}: TileMosaicProps) {
  const ref = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { tier, allows } = useMotion()
  // Site Settings can switch tile mosaics off: the photo then shows assembled at once, with no
  // motion, as in a section whose motion is off.
  const switchedOff = tier !== null && tier !== 'off' && !allows('tiles')
  const [layout, setLayout] = useState<(TileLayout & { src: string }) | null>(null)
  const [inView, setInView] = useState(false)
  const [fx, fy] = focal

  // Build (and rebuild on resize) the tiles for the frame's size.
  useEffect(() => {
    const el = ref.current
    if (!tier || !el) return
    let cancelled = false
    let size = { w: 0, h: 0 }

    const build = async () => {
      const r = el.getBoundingClientRect()
      if (r.width < 10 || r.height < 10) return
      size = { w: r.width, h: r.height }
      const mobile = window.innerWidth < 761
      const image = (mobile && srcMobile) || src
      const natural = await naturalSize(image)
      if (cancelled) return
      const columns = tileColumns(cols, mobile, tier === 'lite')
      setLayout({ ...layoutTiles(r.width, r.height, columns, edge, natural, [fx, fy]), src: image })
    }
    void build()

    const resize = new ResizeObserver(() => {
      const r = el.getBoundingClientRect()
      if (Math.abs(r.width - size.w) > 2 || Math.abs(r.height - size.h) > 2) void build()
    })
    resize.observe(el)
    return () => {
      cancelled = true
      resize.disconnect()
    }
  }, [tier, src, srcMobile, edge, cols, fx, fy])

  // Once built, play when in view (or at once on the off tier).
  useEffect(() => {
    const el = ref.current
    if (!layout || !el || inView) return
    if (tier === 'off' || motionOff(el)) {
      // The off tier (or a section with motion off) shows the final state at once.
      setInView(true)
      return
    }
    const visibility = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        visibility.disconnect()
        setInView(true)
      },
      { threshold: 0.12 },
    )
    visibility.observe(el)
    return () => visibility.disconnect()
  }, [layout, tier, inView])

  // Once the tiles are in place, the ones around a mouse cursor shrink apart to show the ground
  // between them, and close again as it moves on (ADR-0018). Full tier and fine pointers only.
  //
  // While the cursor is over the photo, the tiles are drawn on one canvas, redrawing only those
  // still easing (ADR-0029). Moving hundreds of tiles as page elements restyled every one of them
  // each frame, which froze slower laptops. At rest the canvas is cleared and hidden, and the
  // tiles show as they always do.
  useEffect(() => {
    const el = ref.current
    const canvas = canvasRef.current
    if (!el || !canvas || !layout || !inView || tier !== 'full' || motionOff(el)) return
    if (!window.matchMedia(FINE_POINTER).matches) return
    // The tiles as the page draws them: rounded as their styles are, so the canvas matches.
    const tiles = layout.tiles.map((tile) => ({
      ...tile,
      left: round(tile.left, 1),
      top: round(tile.top, 1),
      size: round(tile.size, 1),
      scale: round(tile.scale, 2),
      bgX: round(tile.bgX, 1),
      bgY: round(tile.bgY, 1),
    }))
    const bg = { bgWidth: round(layout.bgWidth, 1), bgHeight: round(layout.bgHeight, 1) }
    const cell = tiles[0]?.size ?? 0
    if (!cell) return
    const sigma2 = 2 * (cell * 1.25) ** 2
    const pulls = createPulls(tiles.length)
    const pointer = { x: 0, y: 0, over: false, moved: false }
    let ready = false
    let photo: HTMLImageElement | null = null
    let ctx: CanvasRenderingContext2D | null = null
    let orange = ''
    let stop: (() => void) | null = null

    const draw = (n: number, now: number) => {
      const tile = tiles[n]!
      const half = tile.size / 2
      const cx = tile.left + half
      const cy = tile.top + half
      // The tile's widest, at rest, and a hair more: never into its neighbour's square.
      const reach = half * tile.scale + 0.5
      ctx!.clearRect(cx - reach, cy - reach, reach * 2, reach * 2)
      const d = tile.size * scaleFor(tile, pulls.at(n, now))
      if (tile.accent) {
        ctx!.fillStyle = orange
        ctx!.fillRect(cx - d / 2, cy - d / 2, d, d)
      } else {
        const [sx, sy, sw, sh] = cropOf(tile, bg, [photo!.naturalWidth, photo!.naturalHeight])
        ctx!.drawImage(photo!, sx, sy, sw, sh, cx - d / 2, cy - d / 2, d, d)
      }
    }
    // The canvas drawn with every tile as it stands, hidden. Done ahead, in idle time once the
    // tiles have grown in: the first draw decodes the photo for the canvas, which took a tenth
    // of a second, a hitch if it waited for the cursor. Kept while the photo is on screen.
    const prepare = () => {
      if (!photo || ctx) return
      ctx = fitCanvas(canvas, 2, el.getBoundingClientRect()).ctx
      ctx.imageSmoothingQuality = 'high'
      orange = readToken('orange')
      const now = performance.now()
      for (let n = 0; n < tiles.length; n++) draw(n, now)
    }
    const release = () => {
      ctx = null
      canvas.width = 0
      canvas.height = 0
    }
    let idle = 0
    const prepareSoon = () => {
      if (ctx || idle) return
      const run = () => {
        idle = 0
        prepare()
      }
      idle =
        typeof window.requestIdleCallback === 'function'
          ? window.requestIdleCallback(run, { timeout: 2000 })
          : window.setTimeout(run, 300)
    }
    const cancelSoon = () => {
      if (!idle) return
      if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
      idle = 0
    }

    const tick = (_dt: number, now: number) => {
      if (!photo) return
      if (pointer.moved) {
        pointer.moved = false
        const r = el.getBoundingClientRect()
        const x = pointer.x - r.left
        const y = pointer.y - r.top
        tiles.forEach((tile, n) => {
          const g = pointer.over
            ? pull(tile.left + tile.size / 2 - x, tile.top + tile.size / 2 - y, sigma2)
            : 0
          pulls.aim(n, g, now)
        })
      }
      if (pulls.still && !el.hasAttribute('data-canvas')) return finish()
      cancelSoon()
      prepare()
      // The canvas takes over from the tiles in the same frame: it already shows them.
      if (!el.hasAttribute('data-canvas')) el.dataset.canvas = ''
      for (const n of pulls.moving(now)) draw(n, now)
      if (pulls.still) finish()
    }
    // Nothing easing: the loop stops; with the cursor gone too, the tiles take over again, and
    // the canvas, every tile closed, stays ready behind them.
    const finish = () => {
      stop?.()
      stop = null
      if (!pointer.over && pulls.closed) delete el.dataset.canvas
    }
    const wake = () => {
      stop ??= subscribe(tick)
    }

    const onMove = (e: PointerEvent) => {
      if (!ready || e.pointerType === 'touch') return
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.over = true
      pointer.moved = true
      wake()
    }
    const onLeave = () => {
      if (!pointer.over) return
      pointer.over = false
      pointer.moved = true
      wake()
    }

    // On screen, the canvas is prepared; off it (and at rest), it's let go.
    let onScreen = false
    const whenReady = () => {
      if (ready && onScreen && photo) prepareSoon()
    }
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = Boolean(entry?.isIntersecting)
      if (onScreen) return whenReady()
      cancelSoon()
      if (!el.hasAttribute('data-canvas')) release()
    })
    visibility.observe(el)
    void loadPhoto(layout.src).then((img) => {
      photo = img
      whenReady()
    })

    // After the slowest tile has grown into place.
    const settled = Math.max(...tiles.map((tile) => tile.delay)) + 900
    const timer = window.setTimeout(() => {
      ready = true
      whenReady()
    }, settled)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      window.clearTimeout(timer)
      cancelSoon()
      visibility.disconnect()
      stop?.()
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      delete el.dataset.canvas
      release()
    }
  }, [layout, tier, inView])

  return (
    <figure
      ref={ref}
      className={cx('tm', inView && 'in', className)}
      data-motion={switchedOff ? 'off' : undefined}
      role="img"
      aria-label={label}
      style={style}
    >
      {layout?.tiles.map((tile, n) => (
        <i
          key={n}
          className={tile.accent ? 'acc' : undefined}
          style={cssVars(
            { '--s': tile.scale.toFixed(2), '--d': `${tile.delay}ms` },
            {
              left: `${tile.left.toFixed(1)}px`,
              top: `${tile.top.toFixed(1)}px`,
              width: `${tile.size.toFixed(1)}px`,
              height: `${tile.size.toFixed(1)}px`,
              backgroundImage: `url('${layout.src}')`,
              backgroundSize: `${layout.bgWidth.toFixed(1)}px ${layout.bgHeight.toFixed(1)}px`,
              backgroundPosition: `${tile.bgX.toFixed(1)}px ${tile.bgY.toFixed(1)}px`,
            },
          )}
        />
      ))}
      <canvas ref={canvasRef} aria-hidden="true" />
    </figure>
  )
}

const round = (value: number, places: number) => Number(value.toFixed(places))
