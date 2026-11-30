import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { FormStrings } from '@/lib/forms/messages'

import type { ApplyContext } from './apply-context'
import { CareersApplyBlock } from './Component'
import { ApplyForm } from './Component.client'
import { careersApplySeed } from './seed'

/** UI Strings: each word reads as its own key here, but for the thank-you. */
const words = vi.hoisted(
  () =>
    new Proxy({ thanks: 'Thank you, {name}.' } as Record<string, string>, {
      get: (known, key) => known[String(key)] ?? String(key),
    }),
)

vi.mock('@/lib/cms', () => ({
  getStatValues: async () => ({}),
  getGlobal: async (slug: string) =>
    slug === 'ui-strings' || slug === 'module-strings'
      ? { careers: words, forms: words }
      : { privacyPage: 3 },
}))
vi.mock('@/lib/page-paths', () => ({ pagePaths: async () => ({ en: '/privacy', hi: '/privacy' }) }))

const context: ApplyContext = {
  careers: words as unknown as ApplyContext['careers'],
  forms: words as unknown as FormStrings,
  privacy: '/privacy',
}

const pdf = (size = 1024) =>
  new File([new Uint8Array(size)], 'Asha CV.pdf', { type: 'application/pdf' })

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('CareersApply block', () => {
  it('centres the band’s title, in its lines, and copy over the application form', async () => {
    const { container } = render(
      await CareersApplyBlock({ ...careersApplySeed, locale: 'en', isFirst: false }),
    )
    expect(container.querySelector('section')?.className).toContain('enq')
    expect(container.querySelector('section')?.id).toBe('apply')
    const title = screen.getByRole('heading', { level: 2 })
    expect(title.className).toContain('t88')
    expect(title.innerHTML).toBe('SEND US<br>YOUR CV')
    const cv = container.querySelector('input[type="file"]')!
    expect(cv.getAttribute('accept')).toContain('.pdf')
    expect(cv.getAttribute('accept')).toContain('.docx')
    expect(screen.getByRole('link', { name: 'privacyLink' }).getAttribute('href')).toBe('/privacy')
    expect(screen.getByRole('button', { name: /submit/ })).toBeTruthy()
  })
})

describe('the application form', () => {
  const renderForm = (job?: number) => {
    const view = render(<ApplyForm context={context} locale="en" job={job} />)
    const field = (label: string) => screen.getByLabelText(label) as HTMLInputElement
    const fill = (cv: File | null = pdf()) => {
      fireEvent.change(field('name'), { target: { value: 'Asha Rao' } })
      fireEvent.change(field('email'), { target: { value: 'asha@example.com' } })
      if (cv) fireEvent.change(field('cv'), { target: { files: [cv] } })
      fireEvent.click(screen.getByRole('checkbox'))
    }
    const send = () => fireEvent.click(screen.getByRole('button', { name: /submit/ }))
    return { ...view, field, fill, send }
  }

  it('asks for the CV, and refuses one too big or of another kind, before sending', () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    const { container, field, fill, send } = renderForm()
    const error = () => container.querySelector('.err-t')?.textContent
    fill(null)
    send()
    expect(error()).toBe('cvRequired')
    expect(field('cv').closest('.f')?.classList.contains('err')).toBe(true)
    fireEvent.change(field('cv'), {
      target: { files: [new File(['x'], 'cv.png', { type: 'image/png' })] },
    })
    send()
    expect(error()).toBe('cvType')
    fireEvent.change(field('cv'), { target: { files: [pdf(5 * 1024 * 1024 + 1)] } })
    send()
    expect(error()).toBe('cvSize')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('draws the enquiry form’s fields: labels in the row, the CV’s hint kept with its error', () => {
    vi.stubGlobal('fetch', vi.fn())
    const { container, field, send } = renderForm()
    // A space as placeholder keeps the label in the row until the field is filled.
    expect(field('name').getAttribute('placeholder')).toBe(' ')
    expect(field('name').closest('.f')?.hasAttribute('data-required')).toBe(true)
    expect(field('phone').getAttribute('placeholder')).toBe('phonePlaceholder')
    const cv = field('cv')
    const row = cv.closest('.f')!
    const hint = container.querySelector('.fh')!
    expect(hint.textContent).toBe('cvHint')
    expect(cv.getAttribute('aria-describedby')).toBe(hint.id)
    expect(row.hasAttribute('data-filled')).toBe(false)
    // Wrong, then right: the hint stays described throughout.
    fireEvent.change(field('name'), { target: { value: 'Asha Rao' } })
    fireEvent.change(field('email'), { target: { value: 'asha@example.com' } })
    send()
    expect(cv.getAttribute('aria-describedby')?.split(' ')).toContain(hint.id)
    fireEvent.change(cv, { target: { files: [pdf()] } })
    expect(row.hasAttribute('data-filled')).toBe(true)
    expect(container.querySelector('.fn')?.textContent).toBe('Asha CV.pdf')
    send()
    expect(cv.getAttribute('aria-describedby')).toBe(hint.id)
  })

  it('sends the fields, the CV and the role, then thanks the applicant', async () => {
    const fetch = vi.fn(async () => new Response(JSON.stringify({ ok: true })))
    vi.stubGlobal('fetch', fetch)
    // Analytics allowed (M12): the application is counted.
    const gtag = vi.fn()
    vi.stubGlobal('gtag', gtag)
    const { fill, send } = renderForm(42)
    fill()
    send()
    expect((await screen.findByRole('status')).textContent).toBe('Thank you, Asha.')
    expect(gtag).toHaveBeenCalledWith('event', 'apply_submit', { job: '42' })
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('/api/careers/apply')
    const body = init.body as FormData
    expect(body.get('name')).toBe('Asha Rao')
    expect(body.get('job')).toBe('42')
    expect(body.get('locale')).toBe('en')
    expect((body.get('cv') as File).name).toBe('Asha CV.pdf')
  })

  it('shows what the server refused, and when a role has closed', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ ok: false, error: 'invalid', fields: { cv: 'cvType' } }), {
            status: 422,
          }),
      ),
    )
    const { container, fill, send } = renderForm(42)
    fill()
    send()
    await waitFor(() => expect(container.querySelector('.err-t')?.textContent).toBe('cvType'))
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ ok: false, error: 'jobClosed' }), { status: 409 }),
      ),
    )
    send()
    await waitFor(() => expect(container.querySelector('.err-t')?.textContent).toBe('jobClosed'))
  })
})
