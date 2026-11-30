'use client'

import { useEffect, useRef } from 'react'

import { cx } from '@/lib/cx'

import { FIELD_PRESETS, FieldEngine, FRAMINGS, type FramingName } from './field-engine'
import type { PatternId } from './halftone/field'
import { subscribe } from './loop'
import { motionOff } from './motion-scope'
import { useMotion } from './MotionProvider'
import { type ColourToken, readToken } from './tokens'
import { veilBusy } from './veil'

type FieldProps = {
  pattern: PatternId
  /** Where the pattern sits; each framing brings the reference's pitch and strength. */
  framing?: FramingName
  colour?: ColourToken
  /** Overrides the framing's square pitch, in px. */
  pitch?: number
  /** Fixes the pattern's start time instead of the reference's random one (for screenshots). */
  seed?: number
  className?: string
}

/**
 * The halftone pattern field behind heroes (the reference's `Field`). Place it inside a
 * positioned element: it fills that element, and reacts to the pointer anywhere over it.
 *
 * - full: animates, with the cursor lens and orange hot squares, only while on screen.
 * - lite: drawn once per resize at 1× pixel density, no lens.
 * - off: drawn once, still.
 */
export function Field({
  pattern,
  framing = 'hero',
  colour = 'limestone',
  pitch,
  seed,
  className,
}: FieldProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const { tier, allows } = useMotion()

  useEffect(() => {
    const canvas = ref.current
    const host = canvas?.parentElement
    if (!tier || !canvas || !host) return

    const preset = FIELD_PRESETS[framing]
    // A section with motion off draws the field once, like the off tier.
    const animate = tier === 'full' && allows('field') && !motionOff(canvas)
    const engine = new FieldEngine(
      canvas,
      {
        ...preset,
        pitch: pitch ?? preset.pitch,
        pattern,
        colour: readToken(colour),
        accent: readToken('clay'),
        frame: FRAMINGS[framing],
      },
      tier === 'lite' ? 1 : 2,
      seed,
    )

    const resize = new ResizeObserver(() => engine.resize())
    resize.observe(host)

    if (!animate) return () => resize.disconnect()

    // Animate only while on screen, and hold still while the page veil is moving.
    let stop: (() => void) | null = null
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        stop ??= subscribe((dt) => {
          if (!veilBusy()) engine.step(dt)
        })
      } else {
        stop?.()
        stop = null
      }
    })
    visibility.observe(canvas)

    const onMove = (e: PointerEvent) => engine.pointerMove(e)
    const onLeave = () => engine.pointerLeave()
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)

    return () => {
      resize.disconnect()
      visibility.disconnect()
      stop?.()
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
    }
  }, [tier, allows, pattern, framing, colour, pitch, seed])

  return <canvas ref={ref} className={cx('field', className)} aria-hidden="true" />
}
