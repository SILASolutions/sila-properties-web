import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { FOOTER, NAV } from '@/app/(site)/[locale]/%5Fkitchen-sink/fixtures'

import { Footer } from './Footer'
import { isCurrent } from './is-current'
import { Nav } from './Nav'

vi.mock('next/navigation', () => ({ usePathname: () => '/about' }))

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('isCurrent', () => {
  it('matches the page and its children, ignoring hashes and trailing slashes', () => {
    expect(isCurrent('/about', '/about')).toBe(true)
    expect(isCurrent('/services', '/services/food/')).toBe(true)
    expect(isCurrent('/about#our-story', '/about')).toBe(true)
    expect(isCurrent('/', '/about')).toBe(false)
    expect(isCurrent('/', '/')).toBe(true)
    expect(isCurrent('/serv', '/services')).toBe(false)
    expect(isCurrent('https://example.com', '/')).toBe(false)
  })
})

describe('Nav', () => {
  const dropdownButton = (container: HTMLElement) =>
    container.querySelector<HTMLButtonElement>('.dd-btn')!

  it('marks the current page', () => {
    const { container } = render(<Nav content={NAV} />)
    const current = container.querySelector('.links a[aria-current="page"]')
    expect(current?.textContent).toBe('About')
    expect(dropdownButton(container).getAttribute('aria-current')).toBeNull()
  })

  it('marks the portfolio button on a project page', () => {
    const { container } = render(<Nav content={NAV} currentPath="/projects/shubham" />)
    expect(dropdownButton(container).getAttribute('aria-current')).toBe('page')
  })

  it('toggles the dropdown on click and closes it on Escape', () => {
    const { container } = render(<Nav content={NAV} />)
    const button = dropdownButton(container)
    const panel = container.querySelector('.drop')!
    expect(button.getAttribute('aria-expanded')).toBe('false')

    fireEvent.click(button)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(panel.getAttribute('data-open')).toBe('true')
    expect(button.getAttribute('aria-controls')).toBe(panel.id)

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(button.getAttribute('aria-expanded')).toBe('false')
  })

  it('places the dropdown panel right after its button, so Tab reaches its links', () => {
    const { container } = render(<Nav content={NAV} />)
    expect(dropdownButton(container).nextElementSibling?.classList.contains('drop')).toBe(true)
  })

  it('opens the mobile menu as a modal dialog, then returns focus on Escape', () => {
    vi.useFakeTimers()
    const { container } = render(<Nav content={NAV} />)
    const menuButton = container.querySelector<HTMLButtonElement>('.menu-btn')!
    const menu = container.querySelector('.mmenu')!
    expect(menu.getAttribute('role')).toBe('dialog')
    expect(menu.getAttribute('aria-modal')).toBe('true')

    fireEvent.click(menuButton)
    expect(menu.getAttribute('data-open')).toBe('true')
    expect(menuButton.getAttribute('aria-expanded')).toBe('true')
    expect(document.body.style.overflow).toBe('hidden')
    act(() => vi.advanceTimersByTime(60))
    expect(document.activeElement?.className).toBe('close')

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(menu.getAttribute('data-open')).toBe('false')
    expect(document.body.style.overflow).toBe('')
    expect(document.activeElement).toBe(menuButton)
  })

  it('reflects the tone, solid and hidden states as the reference classes', () => {
    const { container } = render(<Nav content={NAV} tone="dark" solid hidden />)
    expect(container.querySelector('header')?.className).toBe('nav dark-nav solid hide')
  })
})

describe('Footer', () => {
  it('renders the labelled columns, the office, social links in a new tab and the legal column', () => {
    const { container } = render(<Footer content={FOOTER} />)
    const labels = [...container.querySelectorAll('.fg .fl > .cap')].map((el) => el.textContent)
    expect(labels).toEqual(['Portfolio', 'SILA Properties', 'Office', 'Follow', 'Legal'])
    const social = [...container.querySelectorAll<HTMLAnchorElement>('.so a')]
    expect(social).toHaveLength(2)
    expect(social.every((a) => a.target === '_blank')).toBe(true)
    expect(container.querySelector('address')?.textContent).toBe(FOOTER.office.address)
    expect(container.querySelector('.lg')?.textContent).toContain(FOOTER.copyright)
    expect(container.querySelector('.fb p')?.textContent).toBe(FOOTER.disclaimer)
    expect(container.querySelector<HTMLAnchorElement>('.btt')?.getAttribute('href')).toBe('#top')
    expect(container.querySelector('.big svg.wm')).not.toBeNull()
  })

  it('shows Register your interest as the filled Clay button', () => {
    const { container } = render(<Footer content={FOOTER} />)
    const cta = container.querySelector<HTMLAnchorElement>('.fc a.btn.clay')
    expect(cta?.textContent).toBe(FOOTER.cta?.label)
    expect(cta?.getAttribute('href')).toBe(FOOTER.cta?.href)
  })

  it('leaves out the button, the disclaimer and the giant wordmark when they are unset', () => {
    const { container } = render(
      <Footer content={{ ...FOOTER, cta: null, disclaimer: '', showWordmark: false }} />,
    )
    expect(container.querySelector('.fc .btn')).toBeNull()
    expect(container.querySelector('.fb p')).toBeNull()
    expect(container.querySelector('.big')).toBeNull()
  })
})
