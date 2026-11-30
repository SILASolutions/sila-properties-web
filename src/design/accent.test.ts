import { describe, expect, it } from 'vitest'

import { markAccent, pickAccent } from './accent'

const page = (markup: string) => {
  const root = document.createElement('div')
  root.innerHTML = markup
  return root
}
const all = () => true
const mark = (text: string, id: string, end = true) =>
  `<span class="punct" id="${id}"${end ? ' data-end=""' : ''}>${text}</span>`

describe('the page’s one orange mark (ADR-0029)', () => {
  it('falls on the first full stop that ends a headline, in the page’s order', () => {
    const root = page(
      `<main><h2>READY TO MOVE FURTHER${mark('?', 'q')}</h2><h2>BUILT ON TRUST${mark('.', 'a', false)} DRIVEN${mark('.', 'b')}</h2><h2>THE SILA WAY${mark('.', 'c')}</h2></main>`,
    )
    expect(pickAccent(root, all)?.id).toBe('b')
  })

  it('takes any full stop, then a closing question, when no stop ends a headline', () => {
    expect(
      pickAccent(
        page(`<main><h2>A${mark('?', 'q')}</h2><h2>B${mark('.', 's', false)} C</h2></main>`),
        all,
      )?.id,
    ).toBe('s')
    expect(pickAccent(page(`<main><h2>A${mark('?', 'q')}</h2></main>`), all)?.id).toBe('q')
  })

  it('prefers the page’s content to its footer, and has none without marks', () => {
    const root = page(
      `<footer><h2>FURTHER TOGETHER${mark('.', 'f')}</h2></footer><main><h1>ABOUT${mark('.', 'm')}</h1></main>`,
    )
    expect(pickAccent(root, all)?.id).toBe('m')
    expect(
      pickAccent(page(`<footer><h2>X${mark('.', 'f')}</h2></footer><main></main>`), all)?.id,
    ).toBe('f')
    expect(pickAccent(page('<main><h1>FURTHER TOGETHER</h1></main>'), all)).toBeNull()
  })

  it('skips a mark that can’t be seen', () => {
    const root = page(
      `<main><h2 class="show-m">A${mark('.', 'phone')}</h2><h2>B${mark('.', 'laptop')}</h2></main>`,
    )
    expect(pickAccent(root, (el) => !el.closest('.show-m'))?.id).toBe('laptop')
  })

  it('gives the accent to one mark only, taking it from any other', () => {
    const root = page(`<main><h2>A${mark('.', 'a')}</h2><h2>B${mark('.', 'b')}</h2></main>`)
    root.querySelector('#b')!.setAttribute('data-accent', '')
    markAccent(root, all)
    expect([...root.querySelectorAll('[data-accent]')].map((el) => el.id)).toEqual(['a'])
  })
})
