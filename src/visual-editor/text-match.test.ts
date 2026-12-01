import { describe, expect, it } from 'vitest'

import { hasFigure, matchImages, matchTexts, normalize, rawText } from './text-match'

const html = (markup: string) => {
  const root = document.createElement('section')
  root.innerHTML = markup
  return root
}

describe('rawText', () => {
  it('reads a headline back as typed: its lines, its orange punctuation', () => {
    const lines = html(
      '<h1><span class="line"><span>THE PEOPLE BEHIND</span></span><span class="line"><span>EVERY PROMISE<span class="punct">.</span></span></span></h1>',
    )
    expect(rawText(lines.firstElementChild!)).toBe('THE PEOPLE BEHIND\nEVERY PROMISE.')
    const breaks = html('<h2>BUILT ON TRUST<span class="punct">.</span><br>DRIVEN</h2>')
    expect(rawText(breaks.firstElementChild!)).toBe('BUILT ON TRUST.\nDRIVEN')
  })

  it('reads paragraphs back with a blank line between them', () => {
    const paras = html('<div><p>One.</p><p>Two.</p></div>')
    expect(rawText(paras.firstElementChild!)).toBe('One.\n\nTwo.')
  })
})

describe('matchTexts', () => {
  it('leaves words that can’t be seen alone: a headline drawn as a logo (ADR-0028)', () => {
    const root = html(
      '<h1 class="logo"><span class="visually-hidden">SILA MHE</span><span class="line"><span><svg aria-hidden="true"></svg></span></span></h1>',
    )
    expect(matchTexts(root, [{ path: 'layout.0.title', value: 'SILA MHE' }]).size).toBe(0)
  })

  it('finds each field’s innermost element, whatever its case or line breaks', () => {
    const root = html(
      '<p class="lbl">Who we are</p><h2>INTEGRATED REAL<br>ESTATE SERVICES<span class="punct">.</span></h2><div class="r"><p>SILA is a platform.</p></div>',
    )
    const found = matchTexts(root, [
      { path: 'layout.1.header.label', value: 'Who we are' },
      { path: 'layout.1.header.title', value: 'INTEGRATED REAL ESTATE SERVICES.' },
      { path: 'layout.1.header.lede', value: 'SILA is a platform.' },
    ])
    const byPath = new Map([...found].map(([el, path]) => [path, el]))
    expect(byPath.get('layout.1.header.label')?.className).toBe('lbl')
    expect(byPath.get('layout.1.header.title')?.tagName).toBe('H2')
    // The paragraph itself, not the column that holds only it.
    expect(byPath.get('layout.1.header.lede')?.tagName).toBe('P')
  })

  it('gives two fields with the same words an element each, and leaves figures to the sidebar', () => {
    const root = html('<span>Read more</span><span>Read more</span><p>Over 450M+ sq. ft.</p>')
    const found = matchTexts(root, [
      { path: 'a', value: 'Read more' },
      { path: 'b', value: 'Read more' },
      { path: 'c', value: 'Over {{stat:sqft}} sq. ft.' },
    ])
    expect([...found.values()].sort()).toEqual(['a', 'b'])
    expect(hasFigure('Over {{stat:sqft}}')).toBe(true)
    expect(normalize('  A\n  B ')).toBe('A B')
  })
})

describe('matchImages', () => {
  it('finds a picture by its file, resized or through the image optimizer', () => {
    const root = html(
      '<img src="/_next/image?url=%2Fapi%2Fmedia%2Ffile%2F13-300x395.jpg&w=640"><figure class="tm"><i style="background-image:url(/api/media/file/fm-10.jpg)"></i></figure>',
    )
    const found = matchImages(root, [
      { path: 'layout.2.images.0.image', filename: '13.jpg' },
      { path: 'layout.1.image', filename: 'fm-10.jpg' },
      { path: 'layout.3.image', filename: '1.jpg' },
    ])
    const paths = new Map([...found].map(([el, path]) => [path, el.tagName]))
    expect(paths.get('layout.2.images.0.image')).toBe('IMG')
    // A picture drawn as tiles: the frame that holds them.
    expect(paths.get('layout.1.image')).toBe('FIGURE')
    expect(paths.has('layout.3.image')).toBe(false)
  })
})
