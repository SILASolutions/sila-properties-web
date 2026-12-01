'use client'

import { useEffect, useRef } from 'react'

import { WORDMARKS } from '@/design/brand'

import { clamp, easeOut, easeSine } from './halftone/util'
import { tween } from './loop'
import { PRELOADED_KEY } from './motion-init'
import { useMotion } from './MotionProvider'
import { fitCanvas, readToken } from './tokens'
import { clearVeil, paintVeil, prepareVeil, veilGrid } from './veil'

/** The counter's starting text: three digits, as the reference shows. */
const pad3 = (n: number) => String(n).padStart(3, '0')
const START = pad3(0)

/** The line wordmark's shapes, read from its file in public/brand (ADR-0002). */
async function loadWordmark(): Promise<{ paths: Path2D[]; x: number; y: number; w: number }> {
  const file = WORDMARKS.line.href.split('#')[0]!
  const text = await (await fetch(file)).text()
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml')
  const symbol = doc.querySelector('symbol#mark')
  const [x = 0, y = 0, w = WORDMARKS.line.width] = (symbol?.getAttribute('viewBox') ?? '')
    .split(/[\s,]+/)
    .map(Number)
  const paths = [...(symbol?.querySelectorAll('path') ?? [])].map(
    (path) => new Path2D(path.getAttribute('d') ?? ''),
  )
  return { paths, x, y, w }
}

/**
 * The first-visit preloader (the reference's `preload()`, lines ~1811–1826): the wordmark drawn
 * in squares while a counter runs 000 → 100, then the ink veil dissolves into the page. Once per
 * session, on the full tier only; the head script decides whether it shows (class `preload`).
 */
export function Preloader() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const countRef = useRef<HTMLSpanElement>(null)
  const { tier } = useMotion()

  useEffect(() => {
    const root = document.documentElement
    const canvas = canvasRef.current
    const counter = countRef.current?.firstChild ?? null
    if (!tier || !canvas || !root.classList.contains('preload')) return
    const controller = new AbortController()
    const { signal } = controller

    const finish = () => {
      root.classList.remove('preload')
      try {
        sessionStorage.setItem(PRELOADED_KEY, '1')
      } catch {
        // Private mode: the preloader may show again next visit, which is harmless.
      }
    }

    const run = async () => {
      if (tier !== 'full') return finish()
      const cotton = readToken('limestone')
      const orange = readToken('clay')
      const ink = readToken('burgundy')
      const { w, h, ctx } = fitCanvas(canvas)
      const P = Math.max(4, Math.round(w / 260))
      const ww = Math.min(w * 0.7, 1100)
      const VBW = WORDMARKS.line.width
      const VBH = WORDMARKS.line.height
      const wh = (ww * VBH) / VBW
      const ox = (w - ww) / 2
      const oy = (h - wh) / 2
      const nc = Math.ceil(ww / P) + 1
      const nr = Math.ceil(wh / P) + 1

      // Rasterise the wordmark small and blurred, then read its coverage per square.
      const off = document.createElement('canvas')
      off.width = nc * 3
      off.height = nr * 3
      const o = off.getContext('2d', { willReadFrequently: true })!
      o.filter = 'blur(1.5px)'
      const mark = await loadWordmark()
      if (signal.aborted) return
      o.scale(off.width / VBW, off.width / VBW)
      o.translate(-mark.x, -mark.y)
      for (const path of mark.paths) o.fill(path)
      const data = o.getImageData(0, 0, off.width, off.height).data
      const v = new Float32Array(nc * nr)
      for (let j = 0; j < nr; j++)
        for (let i = 0; i < nc; i++) {
          let a = 0
          for (let y = 0; y < 3; y++)
            for (let x = 0; x < 3; x++) {
              const px = i * 3 + x
              const py = j * 3 + y
              if (px < off.width && py < off.height) a += data[(py * off.width + px) * 4 + 3]!
            }
          v[j * nc + i] = a / (9 * 255)
        }

      await tween(
        1500,
        (p) => {
          ctx.clearRect(0, 0, w, h)
          ctx.fillStyle = cotton
          if (counter) counter.nodeValue = pad3(Math.round(p * 100))
          for (let j = 0; j < nr; j++)
            for (let i = 0; i < nc; i++) {
              const vv = v[j * nc + i]!
              const f = clamp(p * 1.5 - (i / nc) * 0.5 - (1 - vv) * 0.4)
              const s = P * 0.06 + P * 0.86 * Math.pow(vv, 1.1) * easeOut(f)
              if (s < 0.3) continue
              ctx.globalAlpha = 0.1 + 0.9 * vv
              ctx.fillRect(ox + i * P - s / 2, oy + j * P - s / 2, s, s)
            }
          ctx.globalAlpha = 1
          ctx.fillStyle = orange
          const sq = Math.max(8, P * 1.4) * easeOut(clamp(p * 2 - 1))
          ctx.fillRect(ox + ww + P * 3, oy + wh * 0.1, sq, sq)
        },
        { signal },
      )
      if (signal.aborted) return
      await new Promise((resolve) => window.setTimeout(resolve, 250))
      if (signal.aborted) return

      // Hand over to the veil: a full ink cover in pattern 0, then dissolve into the page.
      const view = prepareVeil()
      const grid = view ? veilGrid(view.w, view.h, 0) : null
      paintVeil(grid, 1, ink, false, 'mask')
      finish()
      await tween(900, (p) => paintVeil(grid, 1 - easeSine(p), ink, false, 'mask'), { signal })
      clearVeil()
    }

    run().catch(() => {
      finish()
      clearVeil()
    })
    // Abort only: under StrictMode the effect runs twice in development and the second run must
    // still find the overlay. The preloader lives in the root layout and never really unmounts;
    // if it did mid-run, the CSS failsafe hides the overlay.
    return () => controller.abort()
  }, [tier])

  return (
    <div id="pre" aria-hidden="true">
      <canvas ref={canvasRef} />
      <span ref={countRef} className="cnt">
        {START}
      </span>
    </div>
  )
}
