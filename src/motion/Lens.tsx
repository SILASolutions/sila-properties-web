'use client'

import { useEffect, useRef } from 'react'

import { cx } from '@/lib/cx'

import { type Lattice, LensEngine, type LensOptions } from './lens-engine'
import { subscribe } from './loop'
import { motionOff } from './motion-scope'
import { useMotion } from './MotionProvider'
import { groundOf, readToken } from './tokens'
import { veilBusy } from './veil'

/** A mouse or trackpad: the lens follows a cursor, so touch screens never get one. */
const FINE_POINTER = '(hover: hover) and (pointer: fine)'
/** The 390 frame stacks the story's panels; the lens is for the 1440 layouts. */
const DESKTOP = '(min-width: 761px)'

/** The field's square pitch, as the reference's hero fields use. */
const FIELD_PITCH = 11

type LensProps = {
  /**
   * `field`: free squares at the field's pitch that grow under the cursor (plain grounds).
   * `sites`: the home hero's sites grid, whose own squares light up under the cursor.
   */
  lattice?: 'field' | 'sites'
  className?: string
}

/** The sites grid's squares (heroes.css `.sg`): 48 columns of cells, each square 35.4% of one. */
function sitesLattice(host: Element): (w: number, h: number) => Lattice {
  let cached: Lattice | null = null
  let key = ''
  return (w, h) => {
    const sg = host.querySelector<HTMLElement>('.sg.desk')
    if (!sg) return { pitch: FIELD_PITCH, ox: 0, oy: 0, cols: 0, rows: 0 }
    if (cached && key === `${w}x${h}`) return cached
    const style = getComputedStyle(sg)
    const left = parseFloat(style.paddingLeft)
    const right = parseFloat(style.paddingRight)
    const top = parseFloat(style.paddingTop)
    const cols = parseInt(style.getPropertyValue('--gc'), 10) || 48
    const cell = (sg.clientWidth - left - right) / cols
    const rows = Math.ceil(sg.querySelectorAll(':scope > b').length / cols)
    cached = {
      pitch: cell,
      ox: left + cell / 2,
      oy: top + cell / 2,
      cols,
      rows,
      square: cell * (1 - 2 * 0.323),
    }
    key = `${w}x${h}`
    return cached
  }
}

/**
 * The cursor lens over a plain ground (ADR-0018): the reference Field's pointer lens without a
 * pattern, so nothing shows at rest and squares gather around the cursor, fading over text. Place
 * it first inside a positioned element (the lens fills it, under its content).
 *
 * Full tier, a fine pointer and the 1440 layouts only; the Site Settings switch for the live
 * field turns it off too. It draws only while the cursor is over its host, then stops.
 */
export function Lens({ lattice = 'field', className }: LensProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const { tier, allows } = useMotion()

  useEffect(() => {
    const canvas = ref.current
    const host = canvas?.parentElement
    if (tier !== 'full' || !allows('field') || !canvas || !host || motionOff(canvas)) return
    const fine = window.matchMedia(FINE_POINTER)
    const desktop = window.matchMedia(DESKTOP)

    const ground = groundOf(canvas)
    const light = ground === 'cotton'
    const options: LensOptions =
      lattice === 'sites'
        ? {
            mode: 'light',
            colour: readToken('cotton'),
            accent: readToken('orange'),
            alpha: 0.55,
            gain: 2.2,
          }
        : {
            mode: 'grow',
            colour: readToken(light ? 'ink' : 'cotton'),
            accent: readToken('orange'),
            alpha: light ? 0.42 : 0.55,
            gain: 2,
          }
    const engine = new LensEngine(
      canvas,
      options,
      lattice === 'sites'
        ? sitesLattice(host)
        : () => ({ pitch: FIELD_PITCH, ox: FIELD_PITCH / 2, oy: FIELD_PITCH / 2 }),
    )

    let stop: (() => void) | null = null
    const run = () => {
      stop ??= subscribe((dt) => {
        if (veilBusy()) return
        engine.step(dt)
        if (engine.idle) {
          engine.release()
          stop?.()
          stop = null
        }
      })
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !fine.matches || !desktop.matches) return
      engine.pointerMove(e)
      run()
    }
    const onLeave = () => engine.pointerLeave()
    const resize = new ResizeObserver(() => engine.stale())
    resize.observe(host)
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)

    return () => {
      resize.disconnect()
      stop?.()
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
    }
  }, [tier, allows, lattice])

  return <canvas ref={ref} className={cx('lens', className)} aria-hidden="true" />
}
