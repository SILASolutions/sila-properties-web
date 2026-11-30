import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { ArrowLink } from './ArrowLink'
import { Button } from './Button'
import { DivisionMark } from './DivisionMark'
import { FigureItem } from './FigureItem'
import { HeadlineText } from './HeadlineText'
import { Label } from './Label'
import { Media } from './Media'
import { NumberedList } from './NumberedList'
import { RowList } from './RowList'
import { Section } from './Section'
import { Wordmark } from './Wordmark'

afterEach(cleanup)

describe('Section', () => {
  it('maps themes to the reference classes and marks the snap point', () => {
    const { container } = render(
      <>
        <Section theme="ink">{null}</Section>
        <Section theme="navy" snap="start">
          {null}
        </Section>
        <Section>{null}</Section>
      </>,
    )
    const [ink, navy, cotton] = container.querySelectorAll('section')
    expect(ink?.className).toContain('dark')
    expect(ink?.dataset.snap).toBe('auto')
    expect(navy?.className).toContain('navy')
    expect(navy?.dataset.snap).toBe('start')
    expect(cotton?.className).toContain('cotton')
  })

  it('sets frame spacing for both frames', () => {
    const { container } = render(
      <Section spacingTop={96} spacingBottom={{ desktop: 120, mobile: 40 }}>
        {null}
      </Section>,
    )
    const section = container.querySelector('section')!
    expect(section.className).toMatch(/\bptv\b/)
    expect(section.className).toMatch(/\bpbv\b/)
    expect(section.style.getPropertyValue('--pt')).toBe('96')
    expect(section.style.getPropertyValue('--mp')).toBe('')
    expect(section.style.getPropertyValue('--pb')).toBe('120')
    expect(section.style.getPropertyValue('--mb')).toBe('40')
  })

  it('adds no padding class for "none" and hides per frame', () => {
    const { container } = render(
      <Section spacingTop="none" spacingBottom="none" hideOn="mobile" anchor="fm360">
        {null}
      </Section>,
    )
    const section = container.querySelector('section')!
    expect(section.className).not.toMatch(/ptv|pbv/)
    expect(section.className).toContain('hide-m')
    expect(section.id).toBe('fm360')
  })
})

describe('Button and ArrowLink', () => {
  it('renders a link with the variant class and the animated line', () => {
    const { container } = render(
      <Button href="/contact" variant="ghost">
        {'Request a Proposal'}
      </Button>,
    )
    const link = container.querySelector('a')!
    expect(link.getAttribute('href')).toBe('/contact')
    expect(link.className).toBe('btn ghost')
    expect(link.querySelector('i[aria-hidden="true"]')).not.toBeNull()
  })

  it('renders a button when there is no href, with no class for the default variant', () => {
    const { container } = render(<Button>{'Send'}</Button>)
    const button = container.querySelector('button')!
    expect(button.type).toBe('button')
    expect(button.className).toBe('btn')
  })

  it('opens external links in a new tab safely', () => {
    const { container } = render(
      <Button href="https://example.com" newTab>
        {'Go'}
      </Button>,
    )
    const link = container.querySelector('a')!
    expect(link.target).toBe('_blank')
    expect(link.rel).toContain('noopener')
  })

  it('renders an arrow link as a span inside a larger link', () => {
    const { container } = render(<ArrowLink>{'Explore'}</ArrowLink>)
    expect(container.querySelector('span.al > i')).not.toBeNull()
    expect(container.querySelector('a')).toBeNull()
  })
})

describe('Label', () => {
  it('shows an optional index before the text', () => {
    const { container } = render(<Label index="01">{'Services'}</Label>)
    const label = container.querySelector('p.lbl')!
    expect(label.querySelector('.ix')?.textContent).toBe('01')
    expect(label.textContent).toBe('01Services')
  })
})

describe('HeadlineText', () => {
  /** The headline's text, and its marks in the accent, in order. */
  const marksOf = (text: string) => {
    const { container } = render(<h1>{<HeadlineText text={text} />}</h1>)
    const h1 = container.querySelector('h1')!
    const marks = [...h1.querySelectorAll('.punct')].map((mark) => mark.textContent).join('')
    return { text: h1.textContent, marks }
  }

  it('sets a headline’s closing marks apart for the accent, the words unchanged', () => {
    expect(marksOf('THE SILA WAY.')).toEqual({ text: 'THE SILA WAY.', marks: '.' })
    // Commas, apostrophes and ampersands stay in the text (ADR-0029).
    expect(marksOf('PERFORMANCE, ASSURED.')).toEqual({
      text: 'PERFORMANCE, ASSURED.',
      marks: '.',
    })
    expect(marksOf('TOGETHER, FROM TODAY TO WHAT’S NEXT.').marks).toBe('.')
    expect(marksOf('LANDOWNER & DEVELOPER SERVICES.').marks).toBe('.')
    expect(marksOf('READY TO MOVE FURTHER?').marks).toBe('?')
  })

  it('flags a mark that ends the text, so the page’s accent can prefer it', () => {
    const { container } = render(
      <h1>
        <HeadlineText text="BUILT ON TRUST. DRIVEN BY CARE.”" />
      </h1>,
    )
    const marks = [...container.querySelectorAll('.punct')]
    expect(marks.map((mark) => mark.hasAttribute('data-end'))).toEqual([false, true])
  })

  it('leaves a point or comma inside a number, and a headline without marks, alone', () => {
    expect(marksOf('OVER 1,200 CHILDREN AND 4.5 STARS.')).toEqual({
      text: 'OVER 1,200 CHILDREN AND 4.5 STARS.',
      marks: '.',
    })
    expect(marksOf('FURTHER TOGETHER')).toEqual({ text: 'FURTHER TOGETHER', marks: '' })
  })
})

describe('NumberedList', () => {
  it('numbers items 01, 02 … and splits them into columns', () => {
    const { container } = render(<NumberedList items={['A', 'B', 'C', 'D', 'E']} columns={2} />)
    const list = container.querySelector('ul.nl') as HTMLElement
    expect(list.style.getPropertyValue('--c')).toBe('2')
    expect(list.style.getPropertyValue('--r')).toBe('3')
    const numbers = [...list.querySelectorAll('.n')].map((n) => n.textContent)
    expect(numbers).toEqual(['01', '02', '03', '04', '05'])
    expect(list.querySelector('.x')?.className).toBe('x b22')
  })
})

describe('RowList', () => {
  const rows = [
    { title: 'One', text: 'First' },
    { title: 'Two', text: 'Second' },
  ]

  it('numbers the rows and uses the requested heading level', () => {
    const { container } = render(<RowList rows={rows} headingLevel="h2" />)
    const headings = container.querySelectorAll('.row h2')
    expect(headings).toHaveLength(2)
    expect(headings[1]?.querySelector('.rix')?.textContent).toBe('02')
  })

  it('leaves a single row unnumbered (the reference’s solo row)', () => {
    const { container } = render(<RowList rows={rows.slice(0, 1)} />)
    expect(container.querySelector('.row.solo h3')).not.toBeNull()
    expect(container.querySelector('.rix')).toBeNull()
  })
})

describe('FigureItem', () => {
  it('maps f92 to the reference’s f104.f92 pair', () => {
    const { container } = render(<FigureItem value="30 to 40%" label="Cost" size="f92" />)
    expect(container.querySelector('.fg > p')?.className).toBe('f104 f92')
  })
})

describe('brand marks', () => {
  it('draws the wordmark from its file, hidden when unlabelled', () => {
    const { container } = render(<Wordmark />)
    const svg = container.querySelector('svg.wm')!
    expect(svg.getAttribute('aria-hidden')).toBe('true')
    expect(svg.getAttribute('viewBox')).toBe('0 0 2831.35 214.91')
    expect(svg.querySelector('use')?.getAttribute('href')).toBe('/brand/wordmark-line.svg#mark')
  })

  it('labels a wordmark that stands alone', () => {
    const { container } = render(<Wordmark variant="stacked" label="Home" />)
    const svg = container.querySelector('svg.wm')!
    expect(svg.getAttribute('role')).toBe('img')
    expect(svg.getAttribute('aria-label')).toBe('Home')
  })

  it('sizes division marks from the reference heights and the mark ratio', () => {
    const { container } = render(
      <>
        <DivisionMark kind="ifm" label="SILA FM" size="hero" />
        <DivisionMark kind="ffs" label="FFS Food Services" size="card" />
      </>,
    )
    const [ifm, ffs] = container.querySelectorAll<SVGSVGElement>('svg.sbm')
    expect(ifm?.style.getPropertyValue('--r')).toBe('4.7220')
    expect(ifm?.style.getPropertyValue('--d')).toBe('42')
    expect(ifm?.style.getPropertyValue('--mo')).toBe('23')
    expect(ifm?.getAttribute('aria-label')).toBe('SILA FM')
    expect(ffs?.style.getPropertyValue('--r')).toBe('1.9349')
    expect(ffs?.style.getPropertyValue('--d')).toBe('40')
    expect(ffs?.style.getPropertyValue('--mo')).toBe('32')
  })
})

describe('Media', () => {
  it('shows the placeholder caption when there is no image', () => {
    const { container } = render(<Media caption="Portrait to come" />)
    const frame = container.querySelector('figure.ph')!
    expect(frame.className).not.toContain('has-img')
    expect(frame.querySelector('figcaption')?.textContent).toBe('Portrait to come')
  })

  it('crops the image around its focal point', () => {
    const { container } = render(
      <Media image={{ url: '/api/media/file/site.jpg', alt: 'A site', focalX: 91, focalY: 50 }} />,
    )
    const img = container.querySelector('figure.ph.has-img img') as HTMLImageElement
    expect(img.alt).toBe('A site')
    expect(img.style.objectPosition).toBe('91% 50%')
  })

  it('shows phones their own photo, each cropped around its own focal point', () => {
    const { container } = render(
      <Media
        image={{ url: '/api/media/file/wide.jpg', alt: 'A site', focalX: 91, focalY: 50 }}
        mobileImage={{ url: '/api/media/file/tall.jpg', alt: 'A site', focalX: 20, focalY: 30 }}
      />,
    )
    const frame = container.querySelector('figure.ph.has-img.art') as HTMLElement
    const source = frame.querySelector('picture > source')!
    expect(source.getAttribute('media')).toBe('(max-width: 760px)')
    expect(source.getAttribute('srcset')).toContain('tall.jpg')
    const img = frame.querySelector('picture > img') as HTMLImageElement
    expect(img.alt).toBe('A site')
    expect(img.getAttribute('srcset')).toContain('wide.jpg')
    expect(frame.style.getPropertyValue('--fp')).toBe('91% 50%')
    expect(frame.style.getPropertyValue('--fp-m')).toBe('20% 30%')
  })
})
