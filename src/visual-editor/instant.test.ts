import { beforeEach, describe, expect, it } from 'vitest'

import { anchorOf, applyLook, createReconciler, GONE, topSections } from './instant'
import type { SectionInfo, SectionLook } from './protocol'

const LOOK: SectionLook = {
  theme: 'limestone',
  spacingTop: '160',
  spacingBottom: '160',
  hideOn: 'none',
}

const info = (id: string, more: Partial<SectionInfo> = {}): SectionInfo => ({
  index: 0,
  id,
  name: `Section ${id}`,
  texts: [],
  images: [],
  look: LOOK,
  ...more,
})

const ids = () =>
  topSections(document)
    .filter((el) => !el.hasAttribute(GONE))
    .map((el) => el.getAttribute('data-sila-section'))

beforeEach(() => {
  document.body.innerHTML = `<main>
    <section data-sila-section="a" data-theme="limestone" class="limestone ptv pbv" style="--pt:160;--pb:160"><h1>A</h1></section>
    <div class="hwrap"><div class="track">
      <section data-sila-section="b" data-theme="burgundy" class="dark ptv pbv"><h2 id="who">B</h2></section>
      <section data-sila-section="c" data-theme="limestone" class="limestone ptv pbv"><p>C</p></section>
    </div></div>
    <section data-sila-section="d" data-theme="burgundy" class="dark pbv"><p>D</p></section>
  </main>`
})

describe('a change of look, shown at once', () => {
  it('swaps the background and spacing the way the Section primitive writes them', () => {
    const el = document.querySelector<HTMLElement>('[data-sila-section="a"]')!
    applyLook(el, LOOK, { ...LOOK, theme: 'burgundy', spacingTop: 'none', spacingBottom: '80' })
    expect(el.className).toBe('pbv dark')
    expect(el.getAttribute('data-theme')).toBe('burgundy')
    expect(el.style.getPropertyValue('--pt')).toBe('')
    expect(el.style.getPropertyValue('--pb')).toBe('80')
    applyLook(el, { ...LOOK, hideOn: 'none' }, { ...LOOK, hideOn: 'mobile' })
    expect(el.classList.contains('hide-m')).toBe(true)
  })

  it('leaves custom spacing, and frames that aren’t Sections, as drawn', () => {
    const el = document.querySelector<HTMLElement>('[data-sila-section="d"]')!
    applyLook(el, LOOK, { ...LOOK, spacingTop: 'custom' })
    expect(el.className).toBe('dark pbv')
    const frame = document.createElement('section')
    frame.setAttribute('data-sila-section', 'story')
    applyLook(frame, LOOK, { ...LOOK, theme: 'burgundy' })
    expect(frame.className).toBe('')
  })
})

describe('sections moved, copied, added and removed, shown at once', () => {
  const start = ['a', 'b', 'c', 'd'].map((id) => info(id))

  it('changes nothing for the page as drawn', () => {
    const reconcile = createReconciler(document)
    expect(reconcile(start)).toBe(false)
    expect(reconcile(start)).toBe(false)
    expect(ids()).toEqual(['a', 'b', 'c', 'd'])
  })

  it('moves sections, across a sideways run too', () => {
    const reconcile = createReconciler(document)
    reconcile(start)
    expect(reconcile(['b', 'a', 'c', 'd'].map((id) => info(id)))).toBe(true)
    expect(ids()).toEqual(['b', 'a', 'c', 'd'])
    expect(reconcile(['d', 'b', 'a', 'c'].map((id) => info(id)))).toBe(true)
    expect(ids()).toEqual(['d', 'b', 'a', 'c'])
  })

  it('hides a removed section, and shows it again on undo', () => {
    const reconcile = createReconciler(document)
    reconcile(start)
    expect(reconcile(['a', 'c', 'd'].map((id) => info(id)))).toBe(true)
    expect(ids()).toEqual(['a', 'c', 'd'])
    expect(reconcile(start)).toBe(true)
    expect(ids()).toEqual(['a', 'b', 'c', 'd'])
  })

  it('copies a duplicated section, without its ids', () => {
    const reconcile = createReconciler(document)
    reconcile(start)
    reconcile([info('a'), info('b'), info('b2', { copyOf: 'b' }), info('c'), info('d')])
    expect(ids()).toEqual(['a', 'b', 'b2', 'c', 'd'])
    const copy = document.querySelector('[data-sila-section="b2"]')!
    expect(copy.textContent).toBe('B')
    expect(copy.querySelector('[id]')).toBeNull()
  })

  it('shows a new section as its kind’s picture until the page is drawn with it', () => {
    const reconcile = createReconciler(document)
    reconcile(start)
    reconcile([info('n', { name: 'Intro', thumbnail: '/block-thumbnails/intro.jpg' }), ...start])
    expect(ids()).toEqual(['n', 'a', 'b', 'c', 'd'])
    const added = document.querySelector('[data-sila-section="n"]')!
    expect(added.querySelector('img')?.getAttribute('src')).toBe('/block-thumbnails/intro.jpg')
    expect(added.textContent).toContain('Intro')
  })

  it('applies a later change of look, and leaves sections the page doesn’t draw alone', () => {
    const reconcile = createReconciler(document)
    // "x" is on the list but outside its dates, so the page doesn't draw it.
    reconcile([...start, info('x')])
    const darker = info('c', { look: { ...LOOK, theme: 'burgundy' } })
    expect(reconcile([info('a'), info('b'), darker, info('d'), info('x')])).toBe(false)
    expect(document.querySelector('[data-sila-section="c"]')!.className).toBe('ptv pbv dark')
    expect(document.querySelector('[data-sila-section="x"]')).toBeNull()
  })
})

describe('where the page is scrolled', () => {
  it('names the first section in view, and how far its top is above the top', () => {
    // The test browser lays nothing out: each section 500px tall, scrolled 700px down.
    topSections(document).forEach((el, i) => {
      el.getBoundingClientRect = () => ({ top: i * 500 - 700, bottom: i * 500 - 200 }) as DOMRect
    })
    expect(anchorOf(document)).toEqual({ id: 'b', offset: -200 })
  })
})
