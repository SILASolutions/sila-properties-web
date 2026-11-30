'use client'

import { usePathname } from 'next/navigation'
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'

import { subscribe, tween } from '@/motion/loop'
import { useMotion } from '@/motion/MotionProvider'

import { readEase } from './ease'
import { type Direction, keyIntent, TouchIntent, WheelIntent, wheelPixels } from './gesture'
import {
  computeStops,
  nearestRest,
  nextMove,
  type SnapMode,
  type SnapNode,
  type Stop,
  stopIndexAt,
} from './stops'

/**
 * Phones and touch tablets: their own momentum scrolling is what feels smooth under a thumb, and
 * taking over every swipe turned it off. There the page scrolls natively, with the browser's
 * gentle section snapping (story.css), and the snap scroller stands aside (ADR-0017).
 */
const TOUCH_PRIMARY = '(hover: none) and (pointer: coarse)'
const subscribeTouch = (onChange: () => void) => {
  const query = window.matchMedia(TOUCH_PRIMARY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}
const isTouchPrimary = () => window.matchMedia(TOUCH_PRIMARY).matches

/** How long a snap takes (BLUEPRINT §5.1: about a second, on --ease). */
const DURATION_MS = 1000
/** A pause in scrolling this long counts as "the page has come to rest". */
const IDLE_MS = 180
/** Keyboard steps inside a tall section. */
const ARROW_PX = 60
const PAGE_SHARE = 0.85
/** Within this distance, a position counts as on a stop. */
const EPSILON = 2

export type SnapEvent = {
  type: 'start' | 'settle'
  index: number
  previous: number
  /** Target (start) or final (settle) scroll position. */
  y: number
  direction: Direction | 0
}

/** How a horizontal story lays out its stops right now. */
export type StoryLayout =
  { kind: 'track'; offsets: number[] } | { kind: 'stacked'; panels: Element[] }

type SnapApi = {
  /** False on the off tier, when Site Settings turn snapping off, or on opted-out pages. */
  enabled: boolean
  /** The stop the page rests on (updates when a snap settles). */
  index: number
  count: number
  /** Where each stop starts, in document pixels (for the section markers). */
  stops: readonly Stop[]
  /** Snaps to a stop index or to the stop holding an element. */
  goTo: (target: number | Element, options?: { instant?: boolean }) => void
  /** Snap start and settle events. */
  subscribe: (listener: (event: SnapEvent) => void) => () => void
  /** Every scroll position change, from one shared listener (CLAUDE.md scroll rules). */
  onScroll: (listener: (y: number) => void) => () => void
  /** The horizontal story registers how it wants to be stepped through. */
  registerStory: (element: Element, layout: () => StoryLayout) => () => void
}

const noop = () => () => {}
const SnapContext = createContext<SnapApi>({
  enabled: false,
  index: 0,
  count: 0,
  stops: [],
  goTo: () => {},
  subscribe: noop,
  onScroll: noop,
  registerStory: noop,
})

/** The snap scroller's state and controls (CLAUDE.md: subscribe here, never to scroll events). */
export function useSnap(): SnapApi {
  return useContext(SnapContext)
}

const EDITABLE = 'input, textarea, select, [contenteditable=""], [contenteditable="true"]'
const isEditable = (el: Element | null) => !!el?.closest(EDITABLE)
const ignored = (el: EventTarget | null) =>
  el instanceof Element && !!el.closest('[data-snap-ignore]')
/** An open modal (the mobile menu) locks the page; snapping stays out of its way. */
const pageLocked = () => document.body.style.overflow === 'hidden'

/**
 * The name of the section (or story panel) in view: its aria-label, or its first heading.
 * Read near the top third of the screen, where a landed section's content starts. innerText,
 * not textContent, so a line break in a heading reads as a space.
 */
export function sectionName(): string | null {
  const el = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 3)
  const region = el?.closest('.pn, [data-snap]')
  if (!region) return null
  const label =
    region.getAttribute('aria-label') ?? region.querySelector<HTMLElement>('h1, h2, h3')?.innerText
  return label?.replace(/\s+/g, ' ').trim() || null
}

/** A horizontal story's track while it runs sideways (it stacks on narrow and touch screens). */
const sidewaysTrack = (track: Element | null | undefined): track is HTMLElement =>
  !!track && getComputedStyle(track).display === 'flex'

const SCROLLS = /auto|scroll/
/** Whether the element, or one of its parents inside the track, scrolls itself on the axis. */
function scrollsItself(el: Element, across: boolean): boolean {
  for (let node: Element | null = el; node && !node.classList.contains('track');) {
    const style = getComputedStyle(node)
    const scrolls = across
      ? SCROLLS.test(style.overflowX) && node.scrollWidth > node.clientWidth + 1
      : SCROLLS.test(style.overflowY) && node.scrollHeight > node.clientHeight + 1
    if (scrolls) return true
    node = node.parentElement
  }
  return false
}

/**
 * Whether the wheel over this target steps the page. The regions the snap scroller leaves alone (a
 * form, a slider) keep it, except in a sideways story's track: there the page's steps carry on
 * over them (a wheel over a form would otherwise nudge the track and spring back), unless the part
 * under the wheel scrolls itself, such as a long message or an open list (ADR-0021).
 */
function wheelSteps(target: EventTarget | null, across: boolean): boolean {
  if (!ignored(target)) return true
  const el = target as Element
  return sidewaysTrack(el.closest('.track')) && !scrollsItself(el, across)
}

/**
 * True while a sideways story fills the screen: its panels move left and right. A sideways page
 * can have several, with the blocks that run down the page between them (ADR-0021).
 */
function inSidewaysStory(): boolean {
  return [...document.querySelectorAll('[data-story]')].some((story) => {
    if (!sidewaysTrack(story.querySelector('.track'))) return false
    const rect = story.getBoundingClientRect()
    return rect.top <= 1 && rect.bottom >= window.innerHeight - 1
  })
}

/**
 * The scroll position that brings an element into view: its own, or, inside a sideways story's
 * track, the place along the track where it shows (the track moves by as much as the page). An
 * element in the last screen of a track lies further along than the track can move: the track's
 * end shows it, and past that the page would move on below the story.
 */
function scrollYFor(target: Element): number {
  const rect = target.getBoundingClientRect()
  const track = target.closest('.track')
  const story = track?.closest('[data-story]')
  if (story && sidewaysTrack(track)) {
    const box = story.getBoundingClientRect()
    const farthest = Math.max(0, box.height - window.innerHeight)
    const along = rect.left - track.getBoundingClientRect().left
    return box.top + window.scrollY + Math.min(along, farthest)
  }
  return rect.top + window.scrollY
}

/** Top-level snap sections: [data-snap] elements not inside another one. */
function snapNodes(stories: Map<Element, () => StoryLayout>): SnapNode[] {
  const sections = [...document.querySelectorAll<HTMLElement>('[data-snap]')].filter(
    (el) => !el.parentElement?.closest('[data-snap]'),
  )
  const y = window.scrollY
  return sections.flatMap((el): SnapNode[] => {
    const rect = el.getBoundingClientRect()
    const top = rect.top + y
    const story = stories.get(el)?.()
    if (story?.kind === 'track') return [{ kind: 'story', top, offsets: story.offsets }]
    if (story?.kind === 'stacked') {
      return story.panels.map((panel) => {
        const r = panel.getBoundingClientRect()
        return { kind: 'section', top: r.top + y, height: r.height, mode: 'auto' }
      })
    }
    const mode = (el.dataset.snap as SnapMode | undefined) ?? 'auto'
    return [{ kind: 'section', top, height: rect.height, mode }]
  })
}

/**
 * Snap per section (BLUEPRINT §5): one wheel, swipe or key gesture moves exactly one section,
 * animated over a second on --ease, and the page never rests part-way through a section, except
 * inside sections taller than the screen, which scroll freely until their edge. Wraps the page.
 *
 * On the off tier (reduced motion, ?still) nothing is intercepted: the page scrolls natively with
 * CSS scroll-snap at proximity (snap.css). `[data-snap-page="off"]` on a page opts it out.
 */
export function SnapScroller({
  enabled: settingsEnabled = true,
  children,
}: {
  /** Site Settings → snap on/off (wired in M4). */
  enabled?: boolean
  children: ReactNode
}) {
  const { tier } = useMotion()
  const pathname = usePathname()
  const [index, setIndex] = useState(0)
  const [count, setCount] = useState(0)
  const [stopList, setStopList] = useState<readonly Stop[]>([])
  const [announcement, setAnnouncement] = useState('')

  const stops = useRef<Stop[]>([])
  const current = useRef(0)
  const animating = useRef(false)
  const stories = useRef(new Map<Element, () => StoryLayout>())
  const snapListeners = useRef(new Set<(event: SnapEvent) => void>())
  const scrollListeners = useRef(new Set<(y: number) => void>())
  const remeasure = useRef<() => void>(() => {})
  const goToRef = useRef<SnapApi['goTo']>(() => {})

  const touchPrimary = useSyncExternalStore(subscribeTouch, isTouchPrimary, () => false)
  const active = tier !== null && tier !== 'off' && settingsEnabled && !touchPrimary

  // Native scrolling on touch screens, snapping gently between sections (story.css).
  useEffect(() => {
    const native = touchPrimary && tier !== null && tier !== 'off' && settingsEnabled
    document.documentElement.classList.toggle('snap-native', native)
    return () => document.documentElement.classList.remove('snap-native')
  }, [touchPrimary, tier, settingsEnabled])

  const emit = useCallback((event: SnapEvent) => {
    for (const listener of snapListeners.current) listener(event)
  }, [])
  const dispatchScroll = useCallback((y: number) => {
    for (const listener of scrollListeners.current) listener(y)
  }, [])

  // One passive scroll listener for everyone who needs the position.
  useEffect(() => {
    const onScroll = () => dispatchScroll(window.scrollY)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [dispatchScroll])

  useEffect(() => {
    if (!active) return
    const optedOut = () => !!document.querySelector('[data-snap-page="off"]')
    // The browser's scrollbar gives way to the section markers (story.css, ADR-0016).
    const root = document.documentElement
    root.classList.toggle('snap-on', !optedOut())
    const ease = readEase()
    const wheel = new WheelIntent()
    const touch = new TouchIntent()
    const controller = new AbortController()
    let freeTarget: number | null = null
    let stopFree: (() => void) | null = null
    let idleTimer = 0
    let pointerDown = false
    let touching = false
    let touchFree = false
    let overscroll = 0
    /** A layout change that came mid-snap: measured once the snap settles. */
    let measureLater = false

    const measure = () => {
      stops.current = computeStops(
        snapNodes(stories.current),
        window.innerHeight,
        document.documentElement.scrollHeight,
      )
      setCount(stops.current.length)
      setStopList(stops.current)
      current.current = stopIndexAt(stops.current, window.scrollY, EPSILON)
      setIndex(current.current)
    }

    const settle = (y: number, direction: Direction | 0, previous: number) => {
      animating.current = false
      wheel.unlock()
      if (measureLater) {
        measureLater = false
        remeasure.current()
      }
      current.current = stopIndexAt(stops.current, y, EPSILON)
      setIndex(current.current)
      if (direction !== 0) setAnnouncement(sectionName() ?? '')
      emit({ type: 'settle', index: current.current, previous, y, direction })
    }

    const animateTo = (y: number, direction: Direction | 0, instant = false) => {
      if (animating.current) return
      stopFree?.()
      stopFree = null
      freeTarget = null
      const from = window.scrollY
      const previous = current.current
      const target = stopIndexAt(stops.current, y, EPSILON)
      if (Math.abs(y - from) < 1) return
      animating.current = true
      wheel.lock()
      emit({ type: 'start', index: target, previous, y, direction })
      if (instant) {
        window.scrollTo(0, y)
        dispatchScroll(y)
        settle(y, direction, previous)
        return
      }
      void tween(
        DURATION_MS,
        (p) => {
          const next = from + (y - from) * ease(p)
          window.scrollTo(0, next)
          dispatchScroll(next)
        },
        { signal: controller.signal },
      ).then(() => {
        if (!controller.signal.aborted) settle(y, direction, previous)
      })
    }

    const step = (direction: Direction) => {
      const move = nextMove(stops.current, window.scrollY, direction, EPSILON)
      if (move.kind === 'snap') animateTo(move.y, direction)
    }

    /** Scrolls inside a tall stop, clamped to its free range, eased over a few frames. */
    const scrollFree = (dy: number, instant = false) => {
      const stop = stops.current[stopIndexAt(stops.current, window.scrollY, EPSILON)]
      if (!stop) return
      const base = freeTarget ?? window.scrollY
      freeTarget = Math.round(Math.min(Math.max(base + dy, stop.top), stop.end))
      if (instant) {
        window.scrollTo(0, freeTarget)
        freeTarget = null
        return
      }
      stopFree ??= subscribe(() => {
        if (freeTarget === null) return
        const y = window.scrollY
        const gap = freeTarget - y
        // Ease by a third of the gap but at least a whole pixel, and land exactly once close:
        // browsers that round scroll positions would otherwise never arrive, and the loop
        // would run on.
        const next =
          Math.abs(gap) < 1.5 ? freeTarget : y + Math.sign(gap) * Math.max(1, Math.abs(gap) * 0.35)
        window.scrollTo(0, next)
        if (next === freeTarget) {
          freeTarget = null
          stopFree?.()
          stopFree = null
        }
      })
    }

    const canCapture = (target: EventTarget | null) =>
      !optedOut() && !pageLocked() && !ignored(target)

    // ---------- wheel ----------
    const onWheel = (e: WheelEvent) => {
      // A sideways swipe steps a sideways story while it fills the screen (its panels move that
      // way); anywhere else it stays the browser's (history swipes, sliders).
      const across = Math.abs(e.deltaX) > Math.abs(e.deltaY)
      if (e.ctrlKey || optedOut() || pageLocked() || !wheelSteps(e.target, across)) return
      if (across && !inSidewaysStory()) return
      const delta = across ? e.deltaX : e.deltaY
      e.preventDefault()
      const direction = wheel.wheel(delta, e.deltaMode, e.timeStamp)
      if (animating.current || delta === 0) return
      const sign: Direction = delta > 0 ? 1 : -1
      const move = nextMove(stops.current, window.scrollY, sign, EPSILON)
      if (move.kind === 'free') {
        scrollFree(wheelPixels(delta, e.deltaMode))
        wheel.consume()
        return
      }
      if (direction === sign) step(direction)
    }

    // ---------- touch ----------
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1 || !canCapture(e.target)) {
        touching = false
        return
      }
      touching = true
      touchFree = false
      overscroll = 0
      stopFree?.()
      stopFree = null
      freeTarget = null
      touch.start(e.touches[0]!.clientY, e.timeStamp)
    }
    const onTouchMove = (e: TouchEvent) => {
      if (!touching) return
      e.preventDefault()
      const dy = touch.move(e.touches[0]!.clientY, e.timeStamp)
      if (animating.current || dy === 0) return
      const move = nextMove(stops.current, window.scrollY, dy > 0 ? 1 : -1, EPSILON)
      if (move.kind === 'free') {
        touchFree = true
        scrollFree(dy, true)
      } else {
        overscroll += dy
      }
    }
    const onTouchEnd = (e: TouchEvent) => {
      if (!touching) return
      touching = false
      const direction = touch.end(e.timeStamp)
      if (animating.current) return
      const velocity = touch.releaseVelocity
      const free = nextMove(stops.current, window.scrollY, velocity >= 0 ? 1 : -1, EPSILON)
      // A swipe that scrolled inside a tall section glides on; it only steps on past the edge
      // when it pushed beyond it.
      if (touchFree && Math.abs(overscroll) < 40) {
        if (free.kind === 'free') scrollFree(velocity * 220)
        return
      }
      if (direction) step(direction)
    }

    // ---------- keyboard ----------
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
      const focused = document.activeElement
      if (isEditable(focused) || !canCapture(focused)) return
      // In a sideways story the left and right arrows step too.
      const across =
        e.key === 'ArrowRight' || e.key === 'ArrowLeft'
          ? inSidewaysStory() && (e.key === 'ArrowRight' ? 1 : -1)
          : 0
      const intent = keyIntent(e.key, e.shiftKey) || across
      if (!intent) return
      // Space on a button or link presses it.
      if (e.key === ' ' && focused?.closest('button, a, [role="button"]')) return
      e.preventDefault()
      if (animating.current) return
      const list = stops.current
      if (intent === 'first') return animateTo(list[0]?.top ?? 0, -1)
      if (intent === 'last') return animateTo(list.at(-1)?.end ?? 0, 1)
      const move = nextMove(list, window.scrollY, intent, EPSILON)
      if (move.kind === 'free') {
        const amount = e.key.startsWith('Arrow') ? ARROW_PX : window.innerHeight * PAGE_SHARE
        scrollFree(intent * amount)
      } else if (move.kind === 'snap') {
        animateTo(move.y, intent)
      }
    }

    // ---------- anchors, focus and anything else that moves the page ----------
    const goTo: SnapApi['goTo'] = (target, options = {}) => {
      const list = stops.current
      let y: number
      if (typeof target === 'number') {
        y = list[Math.max(0, Math.min(target, list.length - 1))]?.top ?? 0
      } else {
        const top = scrollYFor(target)
        const stop = list[stopIndexAt(list, top, EPSILON)]
        if (!stop) return
        // Inside a tall stop, scroll to the element itself (e.g. an anchor half-way down).
        y = stop.end > stop.top ? Math.min(Math.max(top, stop.top), stop.end) : stop.top
      }
      animateTo(y, y > window.scrollY ? 1 : -1, options.instant)
    }
    goToRef.current = goTo

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
      const anchor = (e.target as Element | null)?.closest?.('a[href*="#"]')
      if (!(anchor instanceof HTMLAnchorElement) || optedOut()) return
      const url = new URL(anchor.href, window.location.href)
      if (url.pathname !== window.location.pathname || !url.hash) return
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)))
      if (!target) return
      e.preventDefault()
      e.stopPropagation()
      window.history.pushState(null, '', url.hash)
      goTo(target)
    }
    const onHashChange = () => {
      const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)))
      if (target && !optedOut()) goTo(target)
    }
    const onFocusIn = (e: FocusEvent) => {
      if (animating.current || optedOut() || pageLocked() || !(e.target instanceof Element)) return
      // In a sideways story's track, off to either side is out of view too, and the browser can't
      // bring a field there into view itself (the track's frame is clipped): the snap scroller
      // does, even inside the regions it otherwise leaves alone (a form, a slider).
      const across = sidewaysTrack(e.target.closest('.track'))
      if (ignored(e.target) && !across) return
      const rect = e.target.getBoundingClientRect()
      const inView =
        rect.top >= 0 &&
        rect.bottom <= window.innerHeight &&
        (!across || (rect.left >= 0 && rect.right <= window.innerWidth))
      if (inView) return
      goTo(e.target)
    }

    // After any scroll we didn't drive (scrollbar, find-in-page, history), come to rest on a
    // stop or inside a tall one, never part-way through a section.
    const onScrollIdle = () => {
      window.clearTimeout(idleTimer)
      idleTimer = window.setTimeout(() => {
        if (animating.current || touching || pointerDown || freeTarget !== null || optedOut())
          return
        const y = window.scrollY
        const rest = nearestRest(stops.current, y)
        if (Math.abs(rest - y) > EPSILON) animateTo(rest, rest > y ? 1 : -1)
        else {
          const index = stopIndexAt(stops.current, y, EPSILON)
          if (index !== current.current) {
            const previous = current.current
            current.current = index
            setIndex(index)
            emit({ type: 'settle', index, previous, y, direction: 0 })
          }
        }
      }, IDLE_MS)
    }
    const onPointerDown = () => (pointerDown = true)
    // A press can end where no pointerup arrives (on the browser's own scrollbar, or in another
    // window): any of these ends it, so the page always comes to rest on a stop (ADR-0016).
    const onPointerUp = () => {
      pointerDown = false
      onScrollIdle()
    }
    // The browser says when a scroll it drove has ended: settle then, whatever the pointer did.
    const onScrollEnd = () => {
      pointerDown = false
      onScrollIdle()
    }

    // Re-measure when the layout changes, and keep the current position valid.
    let frame = 0
    const scheduleMeasure = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        // Mid-snap the stops stay as they are, and the page is measured when it settles: a list
        // filtered on a sideways page changes the page's length (ADR-0021).
        if (animating.current) {
          measureLater = true
          return
        }
        measure()
        const y = window.scrollY
        const rest = nearestRest(stops.current, y)
        if (Math.abs(rest - y) > EPSILON && !touching && !pointerDown) window.scrollTo(0, rest)
      })
    }
    remeasure.current = scheduleMeasure

    // Read-only state for tests and the console.
    ;(window as unknown as { __silaSnap?: unknown }).__silaSnap = {
      stops: () => stops.current,
      index: () => current.current,
      animating: () => animating.current,
    }

    measure()
    if (window.location.hash) onHashChange()
    else scheduleMeasure()

    const resize = new ResizeObserver(scheduleMeasure)
    resize.observe(document.body)
    const options = { signal: controller.signal }
    const capture = { signal: controller.signal, passive: false }
    window.addEventListener('wheel', onWheel, capture)
    window.addEventListener('touchstart', onTouchStart, {
      signal: controller.signal,
      passive: true,
    })
    window.addEventListener('touchmove', onTouchMove, capture)
    window.addEventListener('touchend', onTouchEnd, options)
    window.addEventListener('touchcancel', onTouchEnd, options)
    window.addEventListener('keydown', onKeyDown, options)
    window.addEventListener('resize', scheduleMeasure, options)
    window.addEventListener('scroll', onScrollIdle, { signal: controller.signal, passive: true })
    window.addEventListener('pointerdown', onPointerDown, options)
    window.addEventListener('pointerup', onPointerUp, options)
    window.addEventListener('pointercancel', onPointerUp, options)
    window.addEventListener('blur', onPointerUp, options)
    window.addEventListener('scrollend', onScrollEnd, options)
    window.addEventListener('hashchange', onHashChange, options)
    // Capture phase: same-page anchors are handled before next/link sees the click.
    document.addEventListener('click', onClick, { signal: controller.signal, capture: true })
    document.addEventListener('focusin', onFocusIn, options)
    void document.fonts?.ready.then(scheduleMeasure)

    return () => {
      controller.abort()
      root.classList.remove('snap-on')
      resize.disconnect()
      cancelAnimationFrame(frame)
      window.clearTimeout(idleTimer)
      stopFree?.()
      animating.current = false
      remeasure.current = () => {}
      goToRef.current = () => {}
    }
  }, [active, emit, dispatchScroll, pathname])

  // The functions never change, so effects can depend on them without re-running each snap.
  const controls = useMemo(
    () => ({
      goTo: ((target, options) => goToRef.current(target, options)) as SnapApi['goTo'],
      subscribe: ((listener) => {
        snapListeners.current.add(listener)
        return () => {
          snapListeners.current.delete(listener)
        }
      }) as SnapApi['subscribe'],
      onScroll: ((listener) => {
        scrollListeners.current.add(listener)
        return () => {
          scrollListeners.current.delete(listener)
        }
      }) as SnapApi['onScroll'],
      registerStory: ((element, layout) => {
        stories.current.set(element, layout)
        remeasure.current()
        return () => {
          stories.current.delete(element)
          remeasure.current()
        }
      }) as SnapApi['registerStory'],
    }),
    [],
  )
  const api = useMemo<SnapApi>(
    () => ({ ...controls, enabled: active, index, count, stops: stopList }),
    [controls, active, index, count, stopList],
  )

  return (
    <SnapContext.Provider value={api}>
      {children}
      {/* Names the section a snap lands on, without moving focus (BLUEPRINT §5.1). */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </SnapContext.Provider>
  )
}
