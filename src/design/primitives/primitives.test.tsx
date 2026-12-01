import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { ArrowLink } from './ArrowLink'
import { Button } from './Button'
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
        <Section theme="burgundy">{null}</Section>
        <Section theme="ivory" snap="start">
          {null}
        </Section>
        <Section>{null}</Section>
      </>,
    )
    const [burgundy, ivory, limestone] = container.querySelectorAll('section')
    expect(burgundy?.className).toContain('dark')
    expect(burgundy?.dataset.snap).toBe('auto')
    expect(ivory?.className).toContain('ivory')
    expect(ivory?.dataset.snap).toBe('start')
    expect(limestone?.className).toContain('limestone')
  })

  it('sets frame spacing for both frames', () => {
    const { container } = render(
      <Section spacingTop={120} spacingBottom={{ desktop: 120, mobile: 40 }}>
        {null}
      </Section>,
    )
    const section = container.querySelector('section')!
    expect(section.className).toMatch(/\bptv\b/)
    expect(section.className).toMatch(/\bpbv\b/)
    // A step brings its own 390-frame value (src/design/sections.ts).
    expect(section.style.getPropertyValue('--pt')).toBe('120')
    expect(section.style.getPropertyValue('--mp')).toBe('64')
    expect(section.style.getPropertyValue('--pb')).toBe('120')
    expect(section.style.getPropertyValue('--mb')).toBe('40')
  })

  it('adds no padding class for "none" and hides per frame', () => {
    const { container } = render(
      <Section spacingTop="none" spacingBottom="none" hideOn="mobile" anchor="our-story">
        {null}
      </Section>,
    )
    const section = container.querySelector('section')!
    expect(section.className).not.toMatch(/ptv|pbv/)
    expect(section.className).toContain('hide-m')
    expect(section.id).toBe('our-story')
  })
})

describe('Button and ArrowLink', () => {
  it('renders a link with the variant class and the animated line', () => {
    const { container } = render(
      <Button href="/contact" variant="clay">
        {'Enquire'}
      </Button>,
    )
    const link = container.querySelector('a')!
    expect(link.getAttribute('href')).toBe('/contact')
    expect(link.className).toBe('btn clay')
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
  const render1 = (text: string) => render(<h1>{<HeadlineText text={text} />}</h1>).container

  it('sets the words between asterisks in the Regular weight, without the asterisks', () => {
    const h1 = render1('TURNING VISION INTO *PLACE*').querySelector('h1')!
    expect(h1.textContent).toBe('TURNING VISION INTO PLACE')
    expect(h1.querySelector('em')?.textContent).toBe('PLACE')
  })

  it('leaves a headline without emphasis, and its marks, as typed', () => {
    const h1 = render1('FURTHER TOGETHER.').querySelector('h1')!
    expect(h1.textContent).toBe('FURTHER TOGETHER.')
    expect(h1.querySelector('em, span')).toBeNull()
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
    expect(svg.getAttribute('viewBox')).toBe('0 0 3001.7 202.48')
    expect(svg.querySelector('use')?.getAttribute('href')).toBe('/brand/wordmark-line.svg#mark')
  })

  it('labels a wordmark that stands alone', () => {
    const { container } = render(<Wordmark variant="stacked" label="Home" />)
    const svg = container.querySelector('svg.wm')!
    expect(svg.getAttribute('role')).toBe('img')
    expect(svg.getAttribute('aria-label')).toBe('Home')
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
