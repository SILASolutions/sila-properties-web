'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { useHelp } from '@/payload/admin-components/help/HelpProvider'
import { blockSummary } from '@/payload/admin-components/block-summary'

import { BlockPicker } from './BlockPicker'
import { describeChanges, type Meta, type PageDoc } from './changes'
import { imagesOf, setAt, textsOf } from './fields'
import { fitNote, type Measure } from './fit'
import { History } from './History'
import { Icon } from './Icon'
import { duplicate, insert, move, moveTo, remove, type Section } from './layout-ops'
import { since, useEditingLock } from './lock'
import { MediaPicker } from './MediaPicker'
import { Notes, type ReviewNote } from './Notes'
import { received, type SectionInfo, send, type ToEditor, type ToPage } from './protocol'
import { ReviewChanges } from './ReviewChanges'
import { SearchAndSharing } from './SearchAndSharing'
import type { CatalogBlock, MediaInfo } from './server-shared'
import { sectionIdOf } from './sections'
import { Sidebar } from './Sidebar'
import { DEFAULT_SPACING, DEFAULT_THEME } from '@/design/sections'

/**
 * The visual editor (ADR-0024): the page as it looks on the site, in a frame, changed by
 * clicking on it, with a sidebar for the section chosen. Every change saves to the page's draft
 * by itself; undo steps back; editors submit for review and publishers publish, as in the form.
 */
type Props = {
  page: {
    id: number
    title: string
    path: string | null
    status: 'draft' | 'published'
    reviewStatus: string | null
    /** What a publisher asked for when they sent it back (the review's own note). */
    reviewNote: string | null
    layout: Section[]
    meta: Meta | null
  }
  /** The page as the site shows it now; null if it isn't on the site (ADR-0027). */
  live: PageDoc | null
  /** Settings changed in the form since the page was published. */
  formChanges: string[]
  preview: string
  catalog: CatalogBlock[]
  starters: Record<string, Section>
  media: MediaInfo[]
  canPublish: boolean
  editorOnly: boolean
  /** The signed-in person's id, for the editing lock (ADR-0027). */
  me: number
  /** The site's name, description and address, for the search and sharing previews. */
  site: { name: string; description: string; url: string }
  /** Review notes still open on the page (ADR-0027). */
  notes: ReviewNote[]
}

type Doc = PageDoc
type Device = 'desktop' | 'tablet' | 'phone'
type SaveState = 'saved' | 'saving' | 'unsaved' | 'error'

const WIDTHS: Record<Device, number> = { desktop: 1440, tablet: 768, phone: 390 }
const SAVE_AFTER = 700

/** The page in a frame: the one shown, or one drawn afresh behind it (ADR-0027). */
type Frame = { key: number; src: string }

/** The preview's address, made new so the frame loads the page afresh. */
const afresh = (preview: string, n: number) => {
  const url = new URL(preview, window.location.origin)
  url.searchParams.set('path', `${url.searchParams.get('path') ?? '/'}&v=${n}`)
  return `${url.pathname}${url.search}`
}

export function VisualEditor(props: Props) {
  const { catalog, starters } = props
  const help = useHelp()
  const canvas = useRef<HTMLDivElement>(null)

  // The page shown, and while sections that moved are drawn afresh, a second page behind it,
  // shown in its place once it's ready and scrolled to the same place (ADR-0027).
  const [frames, setFrames] = useState<Frame[]>([{ key: 0, src: props.preview }])
  const [active, setActive] = useState(0)
  const activeKey = useRef(0)
  const nextKey = useRef(1)
  const frameEls = useRef(new Map<number, HTMLIFrameElement>())
  const readyFrames = useRef(new Set<number>())
  const pending = useRef<{ key: number; saves: number } | null>(null)
  const anchor = useRef<{ id: string | null; offset: number }>({ id: null, offset: 0 })
  /** Saves finished, so a page drawn afresh knows whether it shows the latest. */
  const saves = useRef(0)
  /** Sections just duplicated, by the section they copy, so the page can copy it at once. */
  const [copies, setCopies] = useState<ReadonlyMap<string, string>>(() => new Map())

  const [doc, setDoc] = useState<Doc>({
    title: props.page.title,
    layout: props.page.layout,
    meta: props.page.meta,
  })
  // The page as the site shows it, to tell what the draft changes (ADR-0027).
  const [live, setLive] = useState<PageDoc | null>(props.live)
  const [history, setHistory] = useState(false)
  const [discarding, setDiscarding] = useState(false)
  const [reviewing, setReviewing] = useState<'publish' | 'submit' | null>(null)
  // Undo and redo: the versions before and after, and a count that redraws their buttons.
  const past = useRef<Doc[]>([])
  const future = useRef<Doc[]>([])
  const [steps, setSteps] = useState({ back: 0, forward: 0 })
  const [selected, setSelected] = useState<number | null>(null)
  const [device, setDevice] = useState<Device>('desktop')
  const [save, setSave] = useState<SaveState>('saved')
  const [status, setStatus] = useState({
    published: props.page.status === 'published',
    review: props.page.reviewStatus,
  })
  const [notice, setNotice] = useState<string | null>(null)
  const [picker, setPicker] = useState<number | null>(null)
  const [choosing, setChoosing] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<number | null>(null)
  // Publishing or sending for review: a few seconds, shown on the button.
  const [busy, setBusy] = useState<'publish' | 'submit' | null>(null)
  const [ready, setReady] = useState(false)
  const [width, setWidth] = useState(1000)
  const [media, setMedia] = useState(() => new Map(props.media.map((m) => [m.id, m])))

  // The editing lock (ADR-0027): Payload's own, so the form sees this editor and this the form.
  const freed = useCallback(
    () => setNotice('Nobody else has the page open now: it’s yours to change.'),
    [],
  )
  const lock = useEditingLock(props.page.id, props.me, freed)
  const readOnly =
    lock.state.kind === 'theirs' || lock.state.kind === 'looking' || lock.state.kind === 'taken'
  const readOnlyRef = useRef(readOnly)
  useEffect(() => {
    readOnlyRef.current = readOnly
  }, [readOnly])

  // Review notes (ADR-0027): pinned by publishers to sections, or to the whole page.
  const [notes, setNotes] = useState<ReviewNote[]>(props.notes)
  const [askingChanges, setAskingChanges] = useState(false)
  const [changesNote, setChangesNote] = useState('')

  // Words that outgrow their space (ADR-0027): what each took when the page opened, by screen
  // size, and the notes for those that now take more.
  const startLines = useRef(new Map<string, number>())
  const [fits, setFits] = useState<Record<string, string>>({})

  const docRef = useRef(doc)
  const saveTimer = useRef(0)
  const redraw = useRef(false)
  const typing = useRef<Doc | null>(null)
  const saveState = useRef<SaveState>('saved')
  const setSaveState = useCallback((state: SaveState) => {
    saveState.current = state
    setSave(state)
  }, [])

  /** To the page shown. */
  const toPage = useCallback(
    (message: ToPage) => send(frameEls.current.get(activeKey.current)?.contentWindow, message),
    [],
  )
  /** To every page that's ready: the one shown and one being drawn afresh. */
  const toPages = useCallback((message: ToPage) => {
    for (const key of readyFrames.current) send(frameEls.current.get(key)?.contentWindow, message)
  }, [])

  /** Draws the page afresh behind the one shown, replacing one already on its way. */
  const reload = useCallback(() => {
    const key = nextKey.current++
    if (pending.current) readyFrames.current.delete(pending.current.key)
    pending.current = { key, saves: saves.current }
    setFrames((all) => [
      ...all.filter((f) => f.key === activeKey.current),
      { key, src: afresh(props.preview, key) },
    ])
  }, [props.preview])

  /** The page drawn afresh is ready: shown in place of the other, if it's still the latest. */
  const swap = useCallback(() => {
    const next = pending.current
    // Only a page drawn after the last save, with nothing waiting to save or being typed; else
    // the next save draws it afresh again.
    if (!next || next.saves !== saves.current || saveState.current !== 'saved' || typing.current)
      return
    pending.current = null
    readyFrames.current.delete(activeKey.current)
    activeKey.current = next.key
    setActive(next.key)
    setFrames((all) => all.filter((f) => f.key === next.key))
  }, [])

  // ---------- saving ----------
  // One save at a time, so an older draft can never land after a newer one; a change made while
  // a save is on its way is saved straight after it.
  const saving = useRef<Promise<void> | null>(null)
  const saveAgain = useRef(false)
  const persist = useCallback((): Promise<void> => {
    window.clearTimeout(saveTimer.current)
    // Someone else has the page: nothing is saved over their changes.
    if (readOnlyRef.current) return Promise.resolve()
    if (saving.current) {
      saveAgain.current = true
      return saving.current
    }
    const run = async () => {
      let current: Doc
      do {
        saveAgain.current = false
        current = docRef.current
        setSaveState('saving')
        try {
          // A take-over still writing its lock: wait, or Payload refuses the save.
          await lock.whenReady()
          const draft = current
          const send = () =>
            fetch(`/api/pages/${props.page.id}?draft=true&autosave=true`, {
              method: 'PATCH',
              credentials: 'include',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({
                title: draft.title,
                layout: draft.layout,
                meta: draft.meta,
              }),
            })
          let response = await send()
          // Locked: read again who has the page. This editor's own, after all (its lock was
          // late): saved again. Someone else's: the lock says who, and saving stops.
          if (response.status === 423) {
            await lock.check()
            if (lock.held()) response = await send()
          }
          if (!response.ok) throw new Error(String(response.status))
          saves.current++
          lock.afterSave()
        } catch {
          setSaveState('error')
          return
        }
      } while (saveAgain.current && docRef.current !== current)
      setSaveState(docRef.current === current ? 'saved' : 'unsaved')
      if (redraw.current) {
        redraw.current = false
        toPage({ type: 'refresh' })
      }
    }
    saving.current = run().finally(() => {
      saving.current = null
    })
    return saving.current
  }, [props.page.id, toPage, setSaveState, lock])

  const schedule = useCallback(
    (refresh: boolean) => {
      if (refresh) redraw.current = true
      setSaveState('unsaved')
      window.clearTimeout(saveTimer.current)
      saveTimer.current = window.setTimeout(() => void persist(), SAVE_AFTER)
    },
    [persist, setSaveState],
  )

  const show = useCallback(
    (next: Doc, refresh: boolean) => {
      setDoc(next)
      docRef.current = next
      schedule(refresh)
    },
    [schedule],
  )

  /** Puts a version on the undo list; a new change clears what redo had. */
  const remember = useCallback((before: Doc) => {
    past.current = [...past.current.slice(-49), before]
    future.current = []
    setSteps({ back: past.current.length, forward: future.current.length })
  }, [])

  /** A change worth undoing: the version before it goes on the undo list. */
  const commit = useCallback(
    (next: Doc) => {
      remember(docRef.current)
      show(next, true)
    },
    [remember, show],
  )

  const undo = useCallback(() => {
    const previous = past.current.at(-1)
    if (!previous || readOnlyRef.current) return
    past.current = past.current.slice(0, -1)
    future.current = [docRef.current, ...future.current]
    setSteps({ back: past.current.length, forward: future.current.length })
    show(previous, true)
  }, [show])

  const redo = useCallback(() => {
    const next = future.current[0]
    if (!next || readOnlyRef.current) return
    future.current = future.current.slice(1)
    past.current = [...past.current, docRef.current]
    setSteps({ back: past.current.length, forward: future.current.length })
    show(next, true)
  }, [show])

  // ---------- changes ----------
  /** Typing changes the draft at once; the step to undo is the text as it was before it. */
  const setText = useCallback(
    (path: string, value: string) => {
      if (!typing.current) typing.current = docRef.current
      show(setAt(docRef.current, path, value), false)
    },
    [show],
  )

  /** Typing finished: one step for undo, and the page redrawn with the words in place. */
  const finishTyping = useCallback(() => {
    const before = typing.current
    typing.current = null
    // Clicked into the words and left without typing: nothing to save.
    if (!before || before === docRef.current) return
    remember(before)
    schedule(true)
  }, [remember, schedule])

  const setLayout = useCallback(
    (layout: Section[], select: number | null = selected) => {
      commit({ ...docRef.current, layout })
      setSelected(select)
    },
    [commit, selected],
  )

  const act = useCallback(
    (index: number, action: 'up' | 'down' | 'duplicate' | 'delete' | 'settings') => {
      const { layout } = docRef.current
      if (action === 'up') setLayout(move(layout, index, -1), Math.max(0, index - 1))
      if (action === 'down')
        setLayout(move(layout, index, 1), Math.min(layout.length - 1, index + 1))
      if (action === 'duplicate') {
        const next = duplicate(layout, index)
        const copy = next[index + 1]?.id
        const source = sectionIdOf(layout[index]!, index)
        if (copy) setCopies((all) => new Map(all).set(copy, source))
        setLayout(next, index + 1)
      }
      if (action === 'delete') setConfirm(index)
      if (action === 'settings') setSelected(index)
    },
    [setLayout],
  )

  const addSection = useCallback(
    (slug: string) => {
      const at = picker ?? docRef.current.layout.length
      const starter = starters[slug] ?? { blockType: slug }
      setLayout(insert(docRef.current.layout, at, starter), at)
      setPicker(null)
      setNotice('Section added. Click its words to make them yours.')
      window.setTimeout(() => toPage({ type: 'scrollTo', index: at }), 300)
    },
    [picker, starters, setLayout, toPage],
  )

  /** Dragged in the section list, which stays in view. */
  const moveSection = useCallback(
    (from: number, to: number) => setLayout(moveTo(docRef.current.layout, from, to), null),
    [setLayout],
  )

  /** Chosen in the section list: shown on the page. */
  const jumpTo = useCallback(
    (index: number) => {
      setSelected(index)
      toPage({ type: 'scrollTo', index })
    },
    [toPage],
  )

  const pickImage = useCallback(
    (info: MediaInfo) => {
      if (!choosing) return
      setMedia((m) => new Map(m).set(info.id, info))
      commit(setAt(docRef.current, choosing, info.id))
      setChoosing(null)
    },
    [choosing, commit],
  )

  // ---------- the page in the frame ----------
  const sections = useMemo<SectionInfo[]>(
    () =>
      doc.layout.map((block, index) => {
        const kind = catalog.find((c) => c.slug === block.blockType)
        const path = `layout.${index}`
        const summary = blockSummary(block)
        const id = sectionIdOf(block, index)
        const settings = (block.section ?? {}) as Record<string, string | null | undefined>
        return {
          index,
          id,
          name: [kind?.label ?? block.blockType, summary].filter(Boolean).join(' · '),
          look: {
            theme: settings.theme ?? DEFAULT_THEME,
            spacingTop: settings.spacingTop ?? DEFAULT_SPACING,
            spacingBottom: settings.spacingBottom ?? DEFAULT_SPACING,
            hideOn: settings.hideOn ?? 'none',
          },
          copyOf: copies.get(id),
          notes: notes.filter((n) => n.section === id).length,
          thumbnail: kind?.thumbnail,
          texts: kind
            ? textsOf(kind.schema, block, path).map(({ path: p, value }) => ({ path: p, value }))
            : [],
          images: kind
            ? imagesOf(kind.schema, block, path).flatMap(({ path: p, id }) => {
                const file = id === null ? null : media.get(id)?.filename
                return file ? [{ path: p, filename: file }] : []
              })
            : [],
        }
      }),
    [doc.layout, catalog, media, copies, notes],
  )

  useEffect(() => {
    if (ready) toPages({ type: 'sections', sections })
  }, [ready, sections, toPages])

  useEffect(() => {
    if (ready) toPages({ type: 'select', index: selected })
  }, [ready, selected, toPages])

  useEffect(() => {
    if (ready) toPages({ type: 'notes', notes: fits })
  }, [ready, fits, toPages])

  useEffect(() => {
    if (ready) toPages({ type: 'readonly', on: readOnly })
  }, [ready, readOnly, toPages])

  /** How the words fit: each compared with what it took when the page opened, on this screen. */
  const measured = useCallback(
    (items: readonly Measure[]) =>
      setFits((was) => {
        const next = { ...was }
        let changed = false
        for (const item of items) {
          const key = `${device}|${item.path}`
          if (!startLines.current.has(key)) startLines.current.set(key, item.lines)
          const note = fitNote(item, startLines.current.get(key) ?? item.lines)
          if (note && next[item.path] !== note) {
            next[item.path] = note
            changed = true
          } else if (!note && item.path in next) {
            delete next[item.path]
            changed = true
          }
        }
        return changed ? next : was
      }),
    [device],
  )

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const message = received<ToEditor>(event)
      if (!message) return
      const key = [...frameEls.current].find(([, el]) => el.contentWindow === event.source)?.[0]
      if (key === undefined) return
      const target = event.source as Window
      // The page being drawn afresh behind: brought up to date, scrolled to the same place,
      // then shown once its photos are in.
      if (key !== activeKey.current) {
        if (key !== pending.current?.key) return
        if (message.type === 'ready') {
          readyFrames.current.add(key)
          send(target, { type: 'sections', sections })
          send(target, { type: 'select', index: selected })
          send(target, { type: 'notes', notes: fits })
          send(target, { type: 'readonly', on: readOnly })
          send(target, { type: 'scrollToAnchor', ...anchor.current })
        } else if (message.type === 'settled') swap()
        return
      }
      switch (message.type) {
        case 'ready':
          readyFrames.current.add(key)
          setReady(true)
          send(target, { type: 'sections', sections })
          send(target, { type: 'notes', notes: fits })
          send(target, { type: 'readonly', on: readOnly })
          break
        case 'measure':
          measured(message.items)
          break
        case 'anchor':
          anchor.current = { id: message.id, offset: message.offset }
          break
        case 'reload':
          reload()
          break
        case 'select':
          setSelected(message.index)
          break
        case 'text':
          setText(message.path, message.value)
          break
        case 'textDone':
          finishTyping()
          break
        case 'image':
          setChoosing(message.path)
          break
        case 'insert':
          setPicker(message.at)
          break
        case 'action':
          act(message.index, message.action)
          break
        case 'key':
          if (message.key === 'undo') undo()
          else redo()
          break
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [
    act,
    finishTyping,
    fits,
    measured,
    readOnly,
    redo,
    reload,
    sections,
    selected,
    setText,
    swap,
    undo,
  ])

  // Listening now: a page that said it was ready before the editor was, and was missed, says so
  // again. Without this, a page that loads faster than the editor stays unchangeable.
  useEffect(() => {
    for (const el of frameEls.current.values()) send(el.contentWindow, { type: 'hello' })
  }, [])

  // The canvas's width, to fit the chosen screen into it.
  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const observer = new ResizeObserver(() => setWidth(el.clientWidth - 48))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Undo and redo from the keyboard; a warning before leaving with changes unsaved.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || (e.target as Element)?.closest?.('input, textarea')) return
      if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault()
        undo()
      } else if (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey)) {
        e.preventDefault()
        redo()
      }
    }
    const onLeave = (e: BeforeUnloadEvent) => {
      if (save === 'unsaved' || save === 'saving') e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('beforeunload', onLeave)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('beforeunload', onLeave)
    }
  }, [undo, redo, save])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 5000)
    return () => window.clearTimeout(timer)
  }, [notice])

  // ---------- review notes ----------
  const addNote = async (section: string | null, body: string): Promise<boolean> => {
    try {
      const response = await fetch('/api/review-notes', {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ page: props.page.id, section, body }),
      })
      if (!response.ok) throw new Error(String(response.status))
      const { doc: note } = (await response.json()) as { doc: { id: number; createdAt: string } }
      setNotes((all) => [
        ...all,
        { id: note.id, section, body, author: 'You', createdAt: note.createdAt },
      ])
      return true
    } catch {
      setNotice('Couldn’t pin the note. Try again.')
      return false
    }
  }

  /** Done: off the list at once; kept on the server as a record of the review. */
  const resolveNote = (id: number) => {
    setNotes((all) => all.filter((n) => n.id !== id))
    void fetch(`/api/review-notes/${id}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ resolved: true }),
    }).then((r) => {
      if (!r.ok) setNotice('Couldn’t mark the note done. Try again.')
    })
  }

  /** A publisher sends the page back to its editors, with what they'd like changed. */
  const askForChanges = async () => {
    setBusy('submit')
    try {
      await persist()
      const response = await fetch(`/api/pages/${props.page.id}?draft=true`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          ...docRef.current,
          reviewStatus: 'changesRequested',
          reviewNote: changesNote.trim() || null,
        }),
      })
      if (!response.ok) throw new Error(String(response.status))
      setStatus((s) => ({ ...s, review: 'changesRequested' }))
      setAskingChanges(false)
      setNotice('Sent back with your notes. Editors see them when they open the page.')
    } catch {
      setNotice('Couldn’t send it back. Try again.')
    } finally {
      setBusy(null)
    }
  }

  // ---------- publishing ----------
  const publish = async () => {
    setBusy('publish')
    try {
      await persist()
      const response = await fetch(`/api/pages/${props.page.id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...docRef.current, _status: 'published' }),
      })
      if (!response.ok) throw new Error(String(response.status))
      setStatus({ published: true, review: 'none' })
      setLive(docRef.current)
      setNotice('Published. The site shows it within seconds.')
    } catch {
      setNotice('Couldn’t publish. Try again, or open the form.')
    } finally {
      setBusy(null)
    }
  }

  const submit = async () => {
    setBusy('submit')
    try {
      await persist()
      const response = await fetch(`/api/pages/${props.page.id}?draft=true`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        // The whole draft with it, so the review is of exactly what's on the screen.
        body: JSON.stringify({ ...docRef.current, reviewStatus: 'pending' }),
      })
      if (!response.ok) throw new Error(String(response.status))
      setStatus((s) => ({ ...s, review: 'pending' }))
      setNotice('Sent for review. Publishers have been emailed.')
    } catch {
      setNotice('Couldn’t send it for review. Try again.')
    } finally {
      setBusy(null)
    }
  }

  // What the draft changes from the live page (ADR-0027); null if the page isn't live.
  const changes = useMemo(
    () => (live ? describeChanges(live, doc, catalog) : null),
    [live, doc, catalog],
  )
  const unpublished = changes === null ? null : changes.length + props.formChanges.length
  // Discard puts back what the editor changes; settings changed in the form stay as they are.
  const discardable = changes?.length ?? 0

  /** Back to what the site shows: one step, which Undo takes back. */
  const discard = () => {
    if (!live) return
    commit({ ...live })
    setSelected(null)
    setDiscarding(false)
    setNotice('Back to the live version. Undo brings your changes back.')
  }

  const restoreVersion = (version: PageDoc, when: string) => {
    commit({ ...version })
    setSelected(null)
    setHistory(false)
    setNotice(`The version from ${when} is the draft now. Undo takes it back.`)
  }

  const screen = WIDTHS[device]
  const scale = Math.min(1, width / screen)
  const saveLabel = {
    saved: 'All changes saved',
    saving: 'Saving…',
    unsaved: 'Saving…',
    error: 'Not saved: check your connection',
  }[save]
  const liveLabel =
    unpublished === null
      ? 'Not on the site yet'
      : unpublished
        ? `${unpublished} ${unpublished === 1 ? 'change' : 'changes'} not live yet`
        : 'Same as the live page'

  return (
    <div className="sila-ve" data-lock={lock.state.kind}>
      <header className="sila-ve-top">
        <Link className="sila-ve-top__back" href="/admin/collections/pages">
          All pages
        </Link>
        <div className="sila-ve-top__title">
          <strong>{doc.title}</strong>
          <span className={`sila-ve-status sila-ve-status--${save}`}>
            {saveLabel} · {liveLabel}
          </span>
        </div>
        <div className="sila-ve-top__group" role="group" aria-label="Undo">
          <button
            type="button"
            className="sila-ve-iconbtn"
            onClick={undo}
            disabled={!steps.back || readOnly}
            title="Undo (Ctrl+Z)"
          >
            Undo
          </button>
          <button
            type="button"
            className="sila-ve-iconbtn"
            onClick={redo}
            disabled={!steps.forward || readOnly}
            title="Redo (Ctrl+Y)"
          >
            Redo
          </button>
          <button
            type="button"
            className="sila-ve-iconbtn"
            onClick={() => setHistory(true)}
            disabled={readOnly}
            title="Earlier versions of this page"
          >
            History
          </button>
          {discardable ? (
            <button
              type="button"
              className="sila-ve-iconbtn"
              onClick={() => setDiscarding(true)}
              disabled={readOnly}
              title="Go back to the version the site shows"
            >
              Discard changes
            </button>
          ) : null}
        </div>
        <div className="sila-ve-top__group" role="group" aria-label="Screen size">
          {(['desktop', 'tablet', 'phone'] as const).map((d) => (
            <button
              key={d}
              type="button"
              className="sila-ve-iconbtn"
              aria-pressed={device === d}
              onClick={() => setDevice(d)}
              title={{ desktop: 'Laptop', tablet: 'Tablet', phone: 'Phone' }[d]}
            >
              {{ desktop: 'Laptop', tablet: 'Tablet', phone: 'Phone' }[d]}
            </button>
          ))}
        </div>
        <div className="sila-ve-top__end">
          <button
            type="button"
            className="sila-ve-btn sila-ve-btn--quiet"
            data-tour="ve-help"
            onClick={() => help.openHelp('visual-editor')}
          >
            <Icon name="concept" /> Help
          </button>
          {props.page.path ? (
            <a
              className="sila-ve-btn sila-ve-btn--quiet"
              href={props.page.path}
              target="_blank"
              rel="noreferrer"
            >
              View live
            </a>
          ) : null}
          {props.canPublish && status.review === 'pending' ? (
            <button
              type="button"
              className="sila-ve-btn sila-ve-btn--quiet"
              onClick={() => setAskingChanges(true)}
              disabled={busy !== null || readOnly}
            >
              Ask for changes
            </button>
          ) : null}
          {props.canPublish ? (
            <button
              type="button"
              className="sila-ve-btn sila-ve-btn--primary"
              onClick={() => setReviewing('publish')}
              disabled={busy !== null || readOnly}
            >
              {busy === 'publish' ? 'Publishing…' : 'Publish'}
            </button>
          ) : props.editorOnly ? (
            <button
              type="button"
              className="sila-ve-btn sila-ve-btn--primary"
              onClick={() => setReviewing('submit')}
              disabled={busy !== null || status.review === 'pending' || readOnly}
            >
              {busy === 'submit'
                ? 'Sending…'
                : status.review === 'pending'
                  ? 'Waiting for review'
                  : status.review === 'changesRequested'
                    ? 'Submit again for review'
                    : 'Submit for review'}
            </button>
          ) : null}
        </div>
      </header>

      <div ref={canvas} className="sila-ve-canvas" data-device={device}>
        {status.review === 'changesRequested' && !readOnly && !props.canPublish ? (
          <div className="sila-ve-lockbar sila-ve-reviewbar" role="status">
            <span>
              A publisher asked for changes
              {props.page.reviewNote ? `: “${props.page.reviewNote}”` : '.'}
              {notes.length
                ? ` Their ${notes.length === 1 ? 'note is' : `${notes.length} notes are`} pinned on the page.`
                : ''}
            </span>
          </div>
        ) : null}
        {lock.state.kind === 'looking' || lock.state.kind === 'taken' ? (
          <div className="sila-ve-lockbar" role="status">
            <span>
              {lock.state.kind === 'looking'
                ? `${lock.state.holder.name} has this page open. You’re looking only.`
                : `${lock.state.holder.name} took over this page. Changes made here now aren’t saved.`}
            </span>
            <button type="button" className="sila-ve-btn" onClick={() => void lock.takeOver()}>
              {lock.state.kind === 'looking' ? 'Take over' : 'Take it back'}
            </button>
          </div>
        ) : null}
        <div
          className="sila-ve-screen"
          style={{ width: screen * scale, height: `calc(100% - 24px)` }}
        >
          {frames.map((f) => (
            <iframe
              key={f.key}
              ref={(el) => {
                if (el) frameEls.current.set(f.key, el)
                else frameEls.current.delete(f.key)
              }}
              title={f.key === active ? 'The page, as it will look' : 'The page, drawn afresh'}
              className={f.key === active ? 'is-shown' : 'is-behind'}
              data-shown={f.key === active ? '' : undefined}
              aria-hidden={f.key === active ? undefined : true}
              tabIndex={f.key === active ? undefined : -1}
              src={f.src}
              style={{
                width: screen,
                height: `${100 / scale}%`,
                transform: `scale(${scale})`,
              }}
            />
          ))}
        </div>
        {notice ? (
          <p className="sila-ve-notice" role="status">
            {notice}
          </p>
        ) : null}
      </div>

      <Sidebar
        page={{ id: props.page.id, title: doc.title }}
        layout={doc.layout}
        selected={selected}
        catalog={catalog}
        media={media}
        onText={(path, value, done) => (done ? finishTyping() : setText(path, value))}
        onSetting={(index, key, value) =>
          commit({
            ...docRef.current,
            ...setAt({ layout: docRef.current.layout }, `layout.${index}.section.${key}`, value),
          })
        }
        onImage={setChoosing}
        onClearImage={(path) => commit(setAt(docRef.current, path, null))}
        onAction={act}
        onDeselect={() => setSelected(null)}
        sections={sections}
        onJump={jumpTo}
        onMove={moveSection}
        onAdd={() => setPicker(docRef.current.layout.length)}
        readOnly={readOnly}
        fits={fits}
        notes={new Map(sections.filter((s) => s.notes).map((s) => [s.id, s.notes ?? 0]))}
        sectionExtras={
          selected !== null && sections[selected] ? (
            <Notes
              notes={notes.filter((n) => n.section === sections[selected]!.id)}
              canWrite={props.canPublish}
              of="section"
              onAdd={(body) => addNote(sections[selected]!.id, body)}
              onDone={resolveNote}
            />
          ) : null
        }
        pageExtras={
          <>
            <Notes
              notes={notes.filter(
                (n) => n.section === null || !sections.some((s) => s.id === n.section),
              )}
              canWrite={props.canPublish}
              of="page"
              onAdd={(body) => addNote(null, body)}
              onDone={resolveNote}
            />
            <SearchAndSharing
              pageId={props.page.id}
              title={doc.title}
              path={props.page.path}
              meta={doc.meta ?? {}}
              site={props.site}
              media={media}
              onText={(path, value, done) => (done ? finishTyping() : setText(path, value))}
              onNoindex={(value) => commit(setAt(docRef.current, 'meta.noindex', value))}
              onImage={() => setChoosing('meta.image')}
              onClearImage={() => commit(setAt(docRef.current, 'meta.image', null))}
            />
          </>
        }
      />
      {lock.state.kind === 'theirs' ? (
        <div
          className="sila-ve-modal"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="sila-ve-lock"
        >
          <div className="sila-ve-modal__box">
            <h2 id="sila-ve-lock">{lock.state.holder.name} has this page open</h2>
            <p>
              They opened it {since(lock.state.holder.since)}, here or in the form. If you both
              change it, one of you loses your changes.
            </p>
            <div className="sila-ve-modal__buttons">
              <Link className="sila-ve-btn sila-ve-btn--quiet" href="/admin/collections/pages">
                All pages
              </Link>
              <button type="button" className="sila-ve-btn" onClick={lock.lookOnly}>
                Just look
              </button>
              <button
                type="button"
                className="sila-ve-btn sila-ve-btn--danger"
                onClick={() => void lock.takeOver()}
              >
                Take over
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {picker !== null ? (
        <BlockPicker catalog={catalog} onPick={addSection} onClose={() => setPicker(null)} />
      ) : null}
      {choosing ? <MediaPicker onPick={pickImage} onClose={() => setChoosing(null)} /> : null}
      {history ? (
        <History
          pageId={props.page.id}
          current={doc}
          catalog={catalog}
          onUse={restoreVersion}
          onClose={() => setHistory(false)}
        />
      ) : null}
      {reviewing ? (
        <ReviewChanges
          action={reviewing}
          changes={changes}
          formChanges={props.formChanges}
          path={props.page.path}
          onClose={() => setReviewing(null)}
          onConfirm={() => {
            const action = reviewing
            setReviewing(null)
            void (action === 'publish' ? publish() : submit())
          }}
        />
      ) : null}
      {askingChanges ? (
        <div
          className="sila-ve-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sila-ve-ask"
        >
          <div className="sila-ve-modal__box">
            <h2 id="sila-ve-ask">Ask for changes</h2>
            <p>
              The page goes back to its editors as a draft. Notes pinned to sections stay with it;
              say here what to change overall.
            </p>
            <label className="sila-ve-field">
              <span>What to change</span>
              <textarea
                rows={3}
                value={changesNote}
                onChange={(e) => setChangesNote(e.target.value)}
              />
            </label>
            <div className="sila-ve-modal__buttons">
              <button
                type="button"
                className="sila-ve-btn sila-ve-btn--quiet"
                onClick={() => setAskingChanges(false)}
              >
                Not yet
              </button>
              <button
                type="button"
                className="sila-ve-btn sila-ve-btn--danger"
                onClick={() => void askForChanges()}
                disabled={busy !== null}
              >
                Send it back
              </button>
            </div>
          </div>
        </div>
      ) : null}
      {discarding ? (
        <div
          className="sila-ve-modal"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="sila-ve-discard"
        >
          <div className="sila-ve-modal__box">
            <h2 id="sila-ve-discard">Go back to the live version?</h2>
            <p>
              The draft becomes what the site shows now, and its {discardable}{' '}
              {discardable === 1 ? 'change goes' : 'changes go'}. Undo brings them back.
            </p>
            <div className="sila-ve-modal__buttons">
              <button
                type="button"
                className="sila-ve-btn sila-ve-btn--quiet"
                onClick={() => setDiscarding(false)}
              >
                Keep my changes
              </button>
              <button type="button" className="sila-ve-btn sila-ve-btn--danger" onClick={discard}>
                Go back to live
              </button>
            </div>
          </div>
        </div>
      ) : null}
      {confirm !== null ? (
        <div
          className="sila-ve-modal"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="sila-ve-confirm"
        >
          <div className="sila-ve-modal__box">
            <h2 id="sila-ve-confirm">Delete this section?</h2>
            <p>
              “{sections[confirm]?.name}” goes from the page. Undo brings it back, and so does an
              older version.
            </p>
            <div className="sila-ve-modal__buttons">
              <button
                type="button"
                className="sila-ve-btn sila-ve-btn--quiet"
                onClick={() => setConfirm(null)}
              >
                Keep it
              </button>
              <button
                type="button"
                className="sila-ve-btn sila-ve-btn--danger"
                onClick={() => {
                  setLayout(remove(docRef.current.layout, confirm), null)
                  setConfirm(null)
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
