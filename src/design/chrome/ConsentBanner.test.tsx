import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { CONSENT_COOKIE, readConsent } from '@/lib/consent'

import { ConsentBanner } from './ConsentBanner'
import type { ConsentContent } from './types'

const content = (keys: ConsentContent['categories'][number]['key'][]): ConsentContent => ({
  title: 'Cookies',
  body: 'We use cookies.',
  categories: keys.map((key) => ({ key, label: key, required: key === 'necessary' })),
  acceptAll: 'Accept all',
  rejectAll: 'Necessary only',
  save: 'Save choices',
  manage: 'Cookie settings',
  policy: null,
})

afterEach(() => {
  cleanup()
  document.cookie = `${CONSENT_COOKIE}=; max-age=0; path=/`
})

describe('ConsentBanner', () => {
  it('accepts only the categories it shows', () => {
    render(<ConsentBanner content={content(['necessary', 'analytics'])} />)
    fireEvent.click(screen.getByRole('button', { name: 'Accept all' }))
    expect(readConsent(document.cookie)).toMatchObject({ analytics: true, marketing: false })
  })

  it('accepts marketing too once the banner offers it', () => {
    render(<ConsentBanner content={content(['necessary', 'analytics', 'marketing'])} />)
    fireEvent.click(screen.getByRole('button', { name: 'Accept all' }))
    expect(readConsent(document.cookie)).toMatchObject({ analytics: true, marketing: true })
  })

  it('"Necessary only" accepts nothing else', () => {
    render(<ConsentBanner content={content(['necessary', 'analytics'])} />)
    fireEvent.click(screen.getByRole('button', { name: 'Necessary only' }))
    expect(readConsent(document.cookie)).toMatchObject({ analytics: false, marketing: false })
  })
})
