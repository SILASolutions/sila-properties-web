'use client'

import { useEffect } from 'react'

import { countUp } from './count-up'
import { motionOff } from './motion-scope'
import { useMotion } from './MotionProvider'

/** Fade-up targets and their count-up figures (the reference's `rvIO`). */
const REVEAL = '.rv'
/** Diagrams, counted squares and other effects that play once in view (the reference's `fxIO`). */
const EFFECT = '[data-fx]'

/**
 * One observer for the whole page, the reference's `tagReveal`: server components mark elements
 * with `rv` (and `rl`, `--rd`) or `data-fx`; this adds `.in` as each comes into view, and starts
 * the count-up of `[data-cu]` figures inside revealed elements. New content (client navigations,
 * live preview) is picked up as it's added.
 */
export function RevealObserver() {
  const { tier, allows } = useMotion()

  useEffect(() => {
    if (tier === null) return
    const controller = new AbortController()
    const animate = allows('reveal')
    const counting = allows('countUp')

    const show = (el: Element) => {
      el.classList.add('in')
      if (!counting) return
      el.querySelectorAll<HTMLElement>('[data-cu]').forEach((figure) => {
        if (figure.dataset.cu === 'done') return
        figure.dataset.cu = 'done'
        void countUp(figure, controller.signal)
      })
    }

    // Off tier (or reveals switched off): final states at once.
    if (!animate) {
      const all = () =>
        document.querySelectorAll(`${REVEAL}:not(.in), ${EFFECT}:not(.in)`).forEach((el) => {
          el.classList.add('in')
        })
      all()
      const mutations = new MutationObserver(all)
      mutations.observe(document.body, { childList: true, subtree: true })
      return () => mutations.disconnect()
    }

    const onEnter: IntersectionObserverCallback = (entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        observer.unobserve(entry.target)
        show(entry.target)
      }
    }
    const reveals = new IntersectionObserver(onEnter, {
      threshold: 0.08,
      rootMargin: '0px 0px -5% 0px',
    })
    const effects = new IntersectionObserver(onEnter, { threshold: 0.12 })

    const watched = new WeakSet<Element>()
    const watch = (el: Element, observer: IntersectionObserver) => {
      if (watched.has(el) || el.classList.contains('in')) return
      watched.add(el)
      // A section with motion off shows its final state at once, figures without counting.
      if (motionOff(el)) {
        el.classList.add('in')
        return
      }
      observer.observe(el)
    }
    /** Watches `root` itself (when it's an element) and everything inside it. */
    const scan = (root: Element | Document) => {
      if (root instanceof Element) {
        if (root.matches(REVEAL)) watch(root, reveals)
        if (root.matches(EFFECT)) watch(root, effects)
      }
      root.querySelectorAll(REVEAL).forEach((el) => watch(el, reveals))
      root.querySelectorAll(EFFECT).forEach((el) => watch(el, effects))
    }
    scan(document)
    const mutations = new MutationObserver((records) => {
      for (const record of records)
        for (const node of record.addedNodes) if (node instanceof Element) scan(node)
    })
    mutations.observe(document.body, { childList: true, subtree: true })

    return () => {
      controller.abort()
      reveals.disconnect()
      effects.disconnect()
      mutations.disconnect()
    }
  }, [tier, allows])

  return null
}
