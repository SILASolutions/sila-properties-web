'use client'

import { useEffect } from 'react'

import { useMotion } from './MotionProvider'

type Taken = { copy: Animation; effect: KeyframeEffect; target: Element }

/**
 * Plays the page's looping CSS animations (the sites grid's and the project map's twinkling
 * squares) as Web Animations, and only near the screen (ADR-0020). Two things kept the main
 * thread busy with the page standing still, a fifth of a modest laptop's:
 *
 * - A CSS animation fires `animationiteration` at the end of every loop, and React listens for
 *   that event at its root, so the browser woke at each loop's end: a hundred squares twinkling
 *   out of step woke it on nearly every frame. A Web Animation with the same keyframes, timing
 *   and current time looks the same and fires no events.
 * - Off screen an animation isn't drawn, so it can't run on the compositor and the browser ticks
 *   it on the main thread instead. Each copy pauses while its square is away from the screen and
 *   carries on from there when it's back.
 *
 * The CSS stays the source: it starts each animation (or doesn't, on the off tier and with
 * reduced motion), and this takes over the ones running now and each one that starts later. The
 * CSS one stays attached, paused and emptied of its keyframes (a second animation on the property
 * would keep the copy off the compositor), so when the page's CSS drops it (`animation: none`, as
 * the project map does while a city is picked) the copy goes too.
 */
export function LoopTakeover() {
  const { tier } = useMotion()
  const ready = tier !== null

  useEffect(() => {
    if (!ready || typeof CSSAnimation === 'undefined') return
    const controller = new AbortController()
    const taken = new Map<Animation, Taken>()
    const byTarget = new Map<Element, Animation>()
    const visibility = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const copy = byTarget.get(entry.target)
          if (entry.isIntersecting) copy?.play()
          else copy?.pause()
        }
      },
      { rootMargin: '20%' },
    )

    const handOver = (css: Animation) => {
      if (!(css instanceof CSSAnimation) || taken.has(css)) return
      const effect = css.effect
      if (!(effect instanceof KeyframeEffect) || !effect.target || effect.pseudoElement) return
      const timing = effect.getTiming()
      if (timing.iterations !== Infinity) return
      const target = effect.target
      const time = css.currentTime
      const keyframes = effect.getKeyframes()
      css.pause()
      css.effect = null
      const copy = target.animate(keyframes, timing)
      if (time !== null) copy.currentTime = time
      taken.set(css, { copy, effect, target })
      byTarget.set(target, copy)
      visibility.observe(target)
      css.addEventListener(
        'cancel',
        () => {
          copy.cancel()
          visibility.unobserve(target)
          taken.delete(css)
          byTarget.delete(target)
        },
        { once: true, signal: controller.signal },
      )
    }

    for (const animation of document.getAnimations()) handOver(animation)
    document.addEventListener(
      'animationstart',
      (e) => {
        if (e.target instanceof Element)
          for (const animation of e.target.getAnimations()) handOver(animation)
      },
      { capture: true, signal: controller.signal },
    )

    return () => {
      controller.abort()
      visibility.disconnect()
      // Hand each animation back to its CSS, where it was.
      for (const [css, { copy, effect }] of taken) {
        const time = copy.currentTime
        copy.cancel()
        css.effect = effect
        if (time !== null) css.currentTime = time
        css.play()
      }
    }
  }, [ready])

  return null
}
