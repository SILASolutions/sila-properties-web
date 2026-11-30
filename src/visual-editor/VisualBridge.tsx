'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { isHeadline, isWide, linesOf, type Measure } from './fit'
import { anchorOf, createReconciler, photosInView, scrollToAnchor } from './instant'
import { received, type SectionInfo, send, type ToPage } from './protocol'
import { matchImages, matchTexts, rawText } from './text-match'

/**
 * The page's side of the visual editor (ADR-0024). The page route renders it in draft mode, and
 * it wakes only inside the editor's frame (`?sila-edit`): it outlines sections and their words,
 * gives each section its buttons, lets words be typed over in place, and tells the editor. The
 * page's links and forms do nothing here; the editor saves, then asks the page to redraw.
 * Staff-only tools: their words are the admin's, not the site's.
 */
const STYLE = `
[data-sila-edit] { cursor: text; outline-offset: 3px; }
[data-sila-edit]:hover { outline: 1px dashed #ff4b1f; }
[data-sila-edit][contenteditable] { outline: 2px solid #ff4b1f; cursor: text; }
[data-sila-image] { cursor: pointer; }
[data-sila-image]:hover { outline: 2px dashed #ff4b1f; outline-offset: -2px; }
.cb, .spy { display: none !important; }
.sila-ve-frame { position: absolute; z-index: 2147483000; pointer-events: none; border: 2px solid #ff4b1f; box-sizing: border-box; }
.sila-ve-frame.is-hover { border-style: dashed; border-width: 1px; }
.sila-ve-bar { position: absolute; z-index: 2147483001; display: flex; align-items: center; gap: 1px; padding: 3px; background: #071a26; outline: 1px solid rgb(247 246 242 / .2); }
.sila-ve-bar span { color: #9ea3a0; padding: 0 8px; font: 400 12px/1 var(--sans, Arial), sans-serif; white-space: nowrap; }
.sila-ve-bar button { height: 26px; padding: 0 9px; border: 0; background: transparent; color: #f7f6f2; font: 500 12px/1 var(--sans, Arial), sans-serif; cursor: pointer; }
.sila-ve-bar button:hover { background: #f7f6f2; color: #071a26; }
.sila-ve-add { position: absolute; z-index: 2147483001; height: 30px; padding: 0 14px; border: 0; background: #071a26; color: #f7f6f2; font: 500 12px/1 var(--sans, Arial), sans-serif; cursor: pointer; outline: 1px solid rgb(247 246 242 / .2); }
.sila-ve-add:hover { background: #10324a; }
[data-sila-gone] { display: none !important; }
[data-sila-edit][contenteditable] .punct { color: inherit !important; }
.sila-ve-notemark { position: absolute; z-index: 2147483001; height: 26px; padding: 0 10px; border: 0; background: #071a26; color: #f7f6f2; font: 500 12px/1 var(--sans, Arial), sans-serif; outline: 1px solid rgb(247 246 242 / .25); cursor: pointer; }
.sila-ve-notemark::before { content: ''; display: inline-block; width: 7px; height: 7px; margin-right: 7px; background: #ff4b1f; vertical-align: 0; }
.sila-ve-fit { position: absolute; z-index: 2147483001; max-width: 360px; padding: 8px 12px; background: #071a26; color: #f7f6f2; font: 400 12px/1.45 var(--sans, Arial), sans-serif; outline: 1px solid rgb(247 246 242 / .2); pointer-events: none; }
.sila-ve-fit::before { content: ''; display: inline-block; width: 7px; height: 7px; margin-right: 8px; background: #ff4b1f; vertical-align: 1px; }
html[data-sila-readonly] [data-sila-edit], html[data-sila-readonly] [data-sila-image] { cursor: default; }
html[data-sila-readonly] [data-sila-edit]:hover, html[data-sila-readonly] [data-sila-image]:hover { outline: none; }
.sila-ve-new { display: grid; place-items: center; align-content: center; gap: 16px; min-height: 60vh; padding: 48px 24px; background: #ece9e3; color: #071a26; font: 500 13px/1.4 var(--sans, Arial), sans-serif; }
.sila-ve-new img { width: min(480px, 80%); height: auto; outline: 1px solid rgb(7 26 38 / .15); }
`

// In words: the brand allows no icons but its own, and none of them says "move" (ADR-0025).
const ACTIONS = [
  ['up', 'Up', 'Move up'],
  ['down', 'Down', 'Move down'],
  ['duplicate', 'Duplicate', 'Duplicate this section'],
  ['delete', 'Delete', 'Delete this section'],
  ['settings', 'Edit', 'Its words, photos and look, on the right'],
] as const

export function VisualBridge() {
  const router = useRouter()

  useEffect(() => {
    if (window.parent === window || !new URLSearchParams(window.location.search).has('sila-edit'))
      return
    const parent = window.parent
    let sections: SectionInfo[] = []
    let selected: number | null = null
    let hovered: number | null = null
    let editing: HTMLElement | null = null
    // Changes shown at once (ADR-0027). Once a section has been moved, added or removed here,
    // the page can't be redrawn in place: the editor draws it afresh behind this one instead.
    const reconcile = createReconciler(document)
    let rearranged = false
    // Someone else has the page: look, don't change (ADR-0027).
    let readonly = false
    // Notes on words that outgrow their space, from the editor, by their place in the data.
    let notes: Record<string, string> = {}

    const style = document.createElement('style')
    style.textContent = STYLE
    document.head.append(style)

    const ui = (tag: string, className: string) => {
      const el = document.createElement(tag)
      el.className = className
      el.setAttribute('data-sila-ui', '')
      document.body.append(el)
      return el
    }
    const hoverFrame = ui('div', 'sila-ve-frame is-hover')
    const selectFrame = ui('div', 'sila-ve-frame')
    const bar = ui('div', 'sila-ve-bar')
    const add = ui('button', 'sila-ve-add')
    add.textContent = '+ Add a section here'
    const fit = ui('div', 'sila-ve-fit')
    // Review notes still open on a section, as a marker at its corner (ADR-0027).
    const marks = new Map<string, HTMLElement>()
    const drawMarks = () => {
      const shown = new Set<string>()
      for (const info of sections) {
        const root = info.notes ? sectionEl(info.index) : null
        if (!root || root.hasAttribute('data-sila-gone')) continue
        let mark = marks.get(info.id)
        if (!mark) {
          mark = ui('button', 'sila-ve-notemark')
          marks.set(info.id, mark)
        }
        mark.textContent = `${info.notes} ${info.notes === 1 ? 'note' : 'notes'}`
        mark.title = 'Review notes on this section: open it to read them'
        mark.dataset.index = String(info.index)
        const box = root.getBoundingClientRect()
        mark.style.top = `${box.top + window.scrollY + 12}px`
        mark.style.left = `${box.left + window.scrollX + 12}px`
        shown.add(info.id)
      }
      for (const [id, mark] of marks)
        if (!shown.has(id)) {
          mark.remove()
          marks.delete(id)
        }
    }
    ;[hoverFrame, selectFrame, bar, add, fit].forEach((el) => (el.style.display = 'none'))

    /** How the words fit their space: all of them after a redraw, or the ones being typed. */
    const measure = (els: Iterable<HTMLElement>) => {
      const items: Measure[] = []
      for (const el of els) {
        const path = el.getAttribute('data-sila-edit')
        if (!path || !el.isConnected || el.closest('[data-sila-gone]')) continue
        items.push({ path, lines: linesOf(el), wide: isWide(el), headline: isHeadline(el) })
      }
      if (items.length) send(parent, { type: 'measure', items })
    }

    // Sections are found by their block's id, so a section that's moved keeps its name and
    // buttons while the page is drawn again.
    const sectionEl = (index: number) => {
      const id = sections.find((s) => s.index === index)?.id
      return id === undefined
        ? null
        : document.querySelector<HTMLElement>(`[data-sila-section="${CSS.escape(id)}"]`)
    }
    const indexOf = (el: Element | null) => {
      const id = el?.closest('[data-sila-section]')?.getAttribute('data-sila-section')
      return sections.find((s) => s.id === id)?.index ?? null
    }
    const place = (el: HTMLElement, box: DOMRect) => {
      el.style.top = `${box.top + window.scrollY}px`
      el.style.left = `${box.left + window.scrollX}px`
      el.style.width = `${box.width}px`
      el.style.height = `${box.height}px`
    }

    // Each section's words and pictures, found by what they show.
    const annotate = () => {
      document.querySelectorAll('[data-sila-edit], [data-sila-image]').forEach((el) => {
        if (el === editing) return
        el.removeAttribute('data-sila-edit')
        el.removeAttribute('data-sila-image')
      })
      for (const info of sections) {
        const root = sectionEl(info.index)
        if (!root) continue
        matchTexts(root, info.texts).forEach((path, el) => el.setAttribute('data-sila-edit', path))
        matchImages(root, info.images).forEach((path, el) =>
          el.setAttribute('data-sila-image', path),
        )
      }
    }

    const draw = () => {
      const hover = hovered === null ? null : sectionEl(hovered)
      if (hover) {
        const box = hover.getBoundingClientRect()
        place(hoverFrame, box)
        hoverFrame.style.display = hovered === selected ? 'none' : 'block'
        const info = sections.find((s) => s.index === hovered)
        bar.innerHTML =
          `<span>${(info?.name ?? '').replace(/[<>&]/g, '')}</span>` +
          ACTIONS.map(
            ([action, word, title]) =>
              `<button type="button" data-action="${action}" title="${title}">${word}</button>`,
          ).join('')
        bar.style.display = 'flex'
        bar.style.top = `${Math.max(box.top + window.scrollY + 8, window.scrollY + 76)}px`
        bar.style.left = `${box.right + window.scrollX - bar.offsetWidth - 8}px`
        add.style.display = 'flex'
        add.style.top = `${box.bottom + window.scrollY - 15}px`
        add.style.left = `${box.left + window.scrollX + box.width / 2 - add.offsetWidth / 2}px`
      } else {
        ;[hoverFrame, bar, add].forEach((el) => (el.style.display = 'none'))
      }
      const chosen = selected === null ? null : sectionEl(selected)
      if (chosen) {
        place(selectFrame, chosen.getBoundingClientRect())
        selectFrame.style.display = 'block'
      } else selectFrame.style.display = 'none'

      drawMarks()

      // A note on the words being typed, or else on the chosen section's first that has one.
      const noted =
        (editing && notes[editing.getAttribute('data-sila-edit') ?? ''] ? editing : null) ??
        [...(chosen?.querySelectorAll<HTMLElement>('[data-sila-edit]') ?? [])].find(
          (el) => notes[el.getAttribute('data-sila-edit') ?? ''],
        ) ??
        null
      if (noted) {
        const box = noted.getBoundingClientRect()
        fit.textContent = notes[noted.getAttribute('data-sila-edit') ?? ''] ?? ''
        fit.style.display = 'block'
        fit.style.top = `${box.bottom + window.scrollY + 10}px`
        fit.style.left = `${Math.max(8, box.left + window.scrollX)}px`
      } else fit.style.display = 'none'
    }

    const stopEditing = (save: boolean) => {
      const el = editing
      if (!el) return
      editing = null
      el.removeAttribute('contenteditable')
      const path = el.getAttribute('data-sila-edit')
      if (path && save) send(parent, { type: 'textDone', path })
    }

    const startEditing = (el: HTMLElement) => {
      if (editing === el || readonly) return
      stopEditing(true)
      editing = el
      el.setAttribute('contenteditable', 'plaintext-only')
      el.focus()
    }

    const onPointer = (e: PointerEvent) => {
      const target = e.target as Element | null
      if (target?.closest('[data-sila-ui]') || readonly) return
      const index = indexOf(target)
      if (index !== hovered) {
        hovered = index
        draw()
      }
    }

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target) return
      const control = target.closest<HTMLElement>('[data-sila-ui]')
      if (control) {
        e.preventDefault()
        if (control.classList.contains('sila-ve-notemark')) {
          selected = Number(control.dataset.index)
          send(parent, { type: 'select', index: selected })
          draw()
          return
        }
        const action = target.closest<HTMLElement>('[data-action]')?.dataset.action
        if (action && hovered !== null)
          send(parent, { type: 'action', index: hovered, action: action as never })
        else if (control === add && hovered !== null)
          send(parent, { type: 'insert', at: hovered + 1 })
        return
      }
      const text = target.closest<HTMLElement>('[data-sila-edit]')
      const image = target.closest<HTMLElement>('[data-sila-image]')
      // Links and buttons don't go anywhere in the editor.
      if (target.closest('a, button, label, summary')) e.preventDefault()
      if (readonly) return
      const index = indexOf(target)
      if (index !== null && index !== selected) {
        selected = index
        send(parent, { type: 'select', index })
        draw()
      }
      if (text) {
        e.preventDefault()
        startEditing(text)
      } else if (image) {
        e.preventDefault()
        send(parent, { type: 'image', path: image.dataset.silaImage ?? '' })
      } else stopEditing(true)
    }

    let measuring = 0
    const onInput = (e: Event) => {
      const el = e.target as HTMLElement
      const path = el.getAttribute?.('data-sila-edit')
      if (!path || el !== editing) return
      send(parent, { type: 'text', path, value: rawText(el) })
      // How the words fit, as they're typed: a moment after each pause.
      window.clearTimeout(measuring)
      measuring = window.setTimeout(() => measure([el]), 150)
    }

    const onKey = (e: KeyboardEvent) => {
      // Outside the words being typed, undo and redo are the editor's: the page has the keyboard
      // once it's been clicked.
      if (!editing && (e.ctrlKey || e.metaKey) && ['z', 'y'].includes(e.key.toLowerCase())) {
        e.preventDefault()
        const redo = e.key.toLowerCase() === 'y' || e.shiftKey
        send(parent, { type: 'key', key: redo ? 'redo' : 'undo' })
        return
      }
      if (!editing) return
      // Enter finishes, as in a form; line breaks and paragraphs are made in the sidebar.
      if (e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault()
        editing.blur()
      }
    }

    const onBlur = (e: FocusEvent) => {
      if (e.target === editing) stopEditing(true)
    }

    // The page's forms don't send in the editor.
    const onSubmit = (e: SubmitEvent) => e.preventDefault()

    let redraw = 0
    const later = () => {
      window.clearTimeout(redraw)
      redraw = window.setTimeout(() => {
        annotate()
        draw()
        measure(document.querySelectorAll<HTMLElement>('[data-sila-edit]'))
      }, 250)
    }
    const observer = new MutationObserver((records) => {
      if (records.some((r) => !(r.target as Element).closest?.('[data-sila-ui]'))) later()
    })
    observer.observe(document.querySelector('main') ?? document.body, {
      subtree: true,
      childList: true,
      characterData: false,
    })

    const onMessage = (e: MessageEvent) => {
      const message = received<ToPage>(e)
      if (!message) return
      if (message.type === 'hello') {
        send(parent, { type: 'ready' })
      } else if (message.type === 'sections') {
        const first = !sections.length
        sections = message.sections
        if (reconcile(sections)) rearranged = true
        annotate()
        draw()
        if (first) measure(document.querySelectorAll<HTMLElement>('[data-sila-edit]'))
      } else if (message.type === 'notes') {
        notes = message.notes
        draw()
      } else if (message.type === 'readonly') {
        readonly = message.on
        if (readonly) {
          stopEditing(true)
          hovered = null
          draw()
        }
        document.documentElement.toggleAttribute('data-sila-readonly', readonly)
      } else if (message.type === 'refresh') {
        if (editing) return
        if (rearranged) send(parent, { type: 'reload' })
        else router.refresh()
      } else if (message.type === 'select') {
        selected = message.index
        draw()
      } else if (message.type === 'scrollTo') {
        sectionEl(message.index)?.scrollIntoView({ block: 'start', behavior: 'smooth' })
      } else if (message.type === 'scrollToAnchor') {
        // Drawn afresh behind the page shown: scroll to the same place, wait for its photos.
        scrollToAnchor(window, message.id, message.offset)
        void photosInView(window).then(() =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => send(parent, { type: 'settled' })),
          ),
        )
      }
    }

    // Where the page is scrolled, so a page drawn afresh opens at the same place.
    let anchorTimer = 0
    const onScroll = () => {
      draw()
      window.clearTimeout(anchorTimer)
      anchorTimer = window.setTimeout(
        () => send(parent, { type: 'anchor', ...anchorOf(document) }),
        120,
      )
    }
    window.addEventListener('message', onMessage)
    document.addEventListener('pointerover', onPointer, true)
    document.addEventListener('click', onClick, true)
    document.addEventListener('input', onInput, true)
    document.addEventListener('keydown', onKey, true)
    document.addEventListener('focusout', onBlur, true)
    document.addEventListener('submit', onSubmit, true)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    send(parent, { type: 'ready' })

    // A new screen size: the words fit it differently.
    let resized = 0
    const onResize = () => {
      window.clearTimeout(resized)
      resized = window.setTimeout(
        () => measure(document.querySelectorAll<HTMLElement>('[data-sila-edit]')),
        300,
      )
    }
    window.addEventListener('resize', onResize)

    return () => {
      window.clearTimeout(anchorTimer)
      window.clearTimeout(measuring)
      window.clearTimeout(resized)
      window.removeEventListener('resize', onResize)
      observer.disconnect()
      window.removeEventListener('message', onMessage)
      document.removeEventListener('pointerover', onPointer, true)
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('input', onInput, true)
      document.removeEventListener('keydown', onKey, true)
      document.removeEventListener('focusout', onBlur, true)
      document.removeEventListener('submit', onSubmit, true)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      ;[style, hoverFrame, selectFrame, bar, add, fit, ...marks.values()].forEach((el) =>
        el.remove(),
      )
    }
  }, [router])

  return null
}
