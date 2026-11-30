import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { FormStrings } from '@/lib/forms/messages'
import { ENQUIRY_FORM } from '@/seed/forms'

import { EnquiryForm, type FormContext } from './EnquiryForm'

// The context is passed in; nothing reads the CMS here.
vi.mock('@/lib/cms', () => ({}))
vi.mock('@/lib/page-paths', () => ({}))

/** The forms' words: each reads as its own key, but for the thank-you. */
const strings = new Proxy({ thanks: 'Thank you, {name}.' } as Record<string, string>, {
  get: (words, key) => words[String(key)] ?? String(key),
}) as unknown as FormStrings

const context: FormContext = { strings, chooseLabel: 'chooseDivision', privacy: '/privacy' }

const answer = (status: number, body: unknown) =>
  vi.fn(async () => new Response(JSON.stringify(body), { status }))

function renderForm() {
  const view = render(
    <EnquiryForm
      form={ENQUIRY_FORM}
      context={context}
      variant="contact"
      locale="en"
      buttonLabel="Send"
    />,
  )
  const field = (label: string) => screen.getByLabelText(label) as HTMLInputElement
  const fill = () => {
    fireEvent.change(field('Name'), { target: { value: 'Asha Rao' } })
    fireEvent.change(field('Email'), { target: { value: 'asha@example.com' } })
    fireEvent.click(screen.getByRole('checkbox'))
  }
  const send = () => fireEvent.click(screen.getByRole('button', { name: /Send/ }))
  return { ...view, field, fill, send }
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  window.history.replaceState(null, '', '/')
})

describe('EnquiryForm', () => {
  it('marks, explains and focuses the first field that’s wrong, as the reference does', () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    const { container, field, send } = renderForm()
    send()
    expect(container.querySelector('.err-t')?.textContent).toBe('nameRequired')
    expect(field('Name').closest('.f')?.classList.contains('err')).toBe(true)
    expect(field('Name').getAttribute('aria-invalid')).toBe('true')
    expect(document.activeElement).toBe(field('Name'))

    fireEvent.change(field('Name'), { target: { value: 'Asha' } })
    fireEvent.change(field('Email'), { target: { value: 'asha@' } })
    send()
    expect(container.querySelector('.err-t')?.textContent).toBe('emailInvalid')
    expect(field('Name').closest('.f')?.classList.contains('err')).toBe(false)

    fireEvent.change(field('Email'), { target: { value: 'asha@example.com' } })
    send()
    expect(container.querySelector('.err-t')?.textContent).toBe('consentRequired')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('sends the values to the forms API, then thanks the visitor by first name', async () => {
    const fetch = answer(200, { ok: true })
    vi.stubGlobal('fetch', fetch)
    // Analytics allowed (M12): the enquiry is counted, with its form.
    const gtag = vi.fn()
    vi.stubGlobal('gtag', gtag)
    const { fill, send } = renderForm()
    fill()
    send()
    expect(await screen.findByRole('status')).toHaveProperty(
      'textContent',
      expect.stringContaining('Thank you, Asha.'),
    )
    expect(gtag).toHaveBeenCalledWith(
      'event',
      'lead_submit',
      expect.objectContaining({ form: String(ENQUIRY_FORM.id) }),
    )
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('/api/forms/submit')
    expect(JSON.parse(String(init.body))).toMatchObject({
      form: 1,
      locale: 'en',
      website: '',
      data: { name: 'Asha Rao', email: 'asha@example.com', division: '', consent: true },
    })
  })

  it('shows what the server says is wrong, or why it refused', async () => {
    vi.stubGlobal('fetch', answer(422, { ok: false, error: 'invalid', fields: { email: 'email' } }))
    const { container, fill, send, field } = renderForm()
    fill()
    send()
    await waitFor(() => expect(container.querySelector('.err-t')?.textContent).toBe('emailInvalid'))
    expect(field('Email').closest('.f')?.classList.contains('err')).toBe(true)

    vi.stubGlobal('fetch', answer(429, { ok: false, error: 'rateLimited', retryAfter: 300 }))
    send()
    await waitFor(() => expect(container.querySelector('.err-t')?.textContent).toBe('tooMany'))
  })
})

describe('the division select', () => {
  const value = (container: HTMLElement) =>
    (container.querySelector('input[name="division"]') as HTMLInputElement).value

  it('opens and chooses from the keyboard', () => {
    const { container } = renderForm()
    const button = screen.getByRole('button', { name: /Division of Interest/ })
    fireEvent.keyDown(button, { key: 'ArrowDown' })
    expect(button.getAttribute('aria-expanded')).toBe('true')
    const list = screen.getByRole('listbox')
    fireEvent.keyDown(list, { key: 'ArrowDown' })
    expect(list.getAttribute('aria-activedescendant')).toMatch(/-opt-1$/)
    fireEvent.keyDown(list, { key: 'Enter' })
    expect(value(container)).toBe('advisory')
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(button.textContent).toContain('Advisory')
    expect(document.activeElement).toBe(button)

    fireEvent.keyDown(button, { key: 'ArrowUp' })
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'Escape' })
    expect(value(container)).toBe('advisory')
  })

  it('takes its division from the address, and goes back to it on a reset', () => {
    window.history.replaceState(null, '', '/contact?division=food')
    const { container } = renderForm()
    expect(value(container)).toBe('food')
    fireEvent.click(screen.getByRole('option', { name: 'Equipment' }))
    expect(value(container)).toBe('equipment')
    fireEvent.reset(container.querySelector('form')!)
    expect(value(container)).toBe('food')
  })
})
