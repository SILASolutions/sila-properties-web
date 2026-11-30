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
    expect(isCurrent('/services/advisory#fm360', '/services/advisory')).toBe(true)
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

  it('marks the services button on a division page', () => {
    const { container } = render(<Nav content={NAV} currentPath="/services/food" />)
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
  it('renders the link columns, social links in a new tab and the bottom bar', () => {
    const { container } = render(<Footer content={FOOTER} />)
    expect(container.querySelectorAll('.fl > div')).toHaveLength(2)
    const social = [...container.querySelectorAll<HTMLAnchorElement>('.so a')]
    expect(social).toHaveLength(4)
    expect(social.every((a) => a.target === '_blank')).toBe(true)
    expect(container.querySelector('.bar')?.textContent).toContain(FOOTER.copyright)
    expect(container.querySelector('.big svg.wm')).not.toBeNull()
  })

  it('can leave out the giant wordmark', () => {
    const { container } = render(<Footer content={{ ...FOOTER, showWordmark: false }} />)
    expect(container.querySelector('.big')).toBeNull()
  })
})
