'use client'

import { useEffect, useRef } from 'react'

import type { PatternId } from './halftone/field'
import { drawMask, type MaskGrid, maskGrid } from './halftone/mask'
import { easeSine } from './halftone/util'
import { tween } from './loop'
import { motionOff } from './motion-scope'
import { useMotion } from './MotionProvider'
import { fitCanvas, groundOf, readToken } from './tokens'

/**
 * The halftone image reveal (the reference's `setupPh`, lines ~1501–1514). Rendered by Media
 * inside its frame: a mask in the section's ground colour covers the image, then dissolves in
 * the pattern's shape once the frame is 15% in view.
 *
 * The frame carries `data-reveal`: '' until the mask is painted (CSS keeps the image hidden so
 * nothing flashes), 'ready' while it waits, and 'done' after.
 */
export function HalftoneReveal({ pattern = 0 }: { pattern?: PatternId }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const { tier, allows } = useMotion()

  useEffect(() => {
    const canvas = ref.current
    const frame = canvas?.parentElement
    if (!tier || !canvas || !frame) return
    if (!allows('imageReveal') || motionOff(frame)) {
      frame.setAttribute('data-reveal', 'done')
      return
    }

    const maxDpr = tier === 'lite' ? 1 : 2
    const colour = readToken(groundOf(frame))
    let progress = 1
    let grid: MaskGrid | null = null
    let started = false
    let timer = 0
    const controller = new AbortController()

    const paint = () => {
      const { w, h, ctx } = fitCanvas(canvas, maxDpr)
      grid = maskGrid(w, h, pattern, Math.max(7, Math.min(w, h) / 60))
      ctx.clearRect(0, 0, w, h)
      if (progress > 0) drawMask(ctx, grid, progress, colour, false)
    }
    paint()
    frame.setAttribute('data-reveal', 'ready')

    const resize = new ResizeObserver(paint)
    resize.observe(frame)

    const visibility = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || started) return
        started = true
        visibility.disconnect()
        timer = window.setTimeout(
          () => {
            void tween(
              1400,
              (p) => {
                progress = 1 - easeSine(p)
                const ctx = canvas.getContext('2d')!
                const r = canvas.getBoundingClientRect()
                ctx.clearRect(0, 0, r.width, r.height)
                if (grid) drawMask(ctx, grid, progress, colour, false)
              },
              { signal: controller.signal },
            ).then(() => {
              if (!controller.signal.aborted) frame.setAttribute('data-reveal', 'done')
            })
          },
          100 + Math.random() * 120,
        )
      },
      { threshold: 0.15 },
    )
    visibility.observe(frame)

    return () => {
      controller.abort()
      window.clearTimeout(timer)
      resize.disconnect()
      visibility.disconnect()
    }
  }, [tier, allows, pattern])

  return <canvas ref={ref} aria-hidden="true" />
}
