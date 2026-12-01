import { describe, expect, it } from 'vitest'

import { failureMessage } from './google-messages'
import {
  failureReason,
  GOOGLE_SIGN_IN_URL,
  GoogleSignInError,
  googleSignInPlugins,
  workspaceEmail,
} from './google'

const DOMAIN = 'example.co.in'

describe('Google sign-in (ADR-0031)', () => {
  it('accepts only a verified account of the Workspace domain, by its email in lower case', () => {
    expect(
      workspaceEmail({ email: 'Asha.Rao@Example.co.in', email_verified: true, hd: DOMAIN }, DOMAIN),
    ).toBe('asha.rao@example.co.in')
  })

  it.each([
    ['an unverified email', { email: `a@${DOMAIN}`, email_verified: false, hd: DOMAIN }],
    ['no email', { email_verified: true, hd: DOMAIN }],
    ['a personal Gmail account', { email: 'a@gmail.com', email_verified: true }],
    ['another Workspace', { email: 'a@other.com', email_verified: true, hd: 'other.com' }],
    ['a domain claimed without the Workspace', { email: `a@${DOMAIN}`, email_verified: true }],
    ['a lookalike domain', { email: `a@evil${DOMAIN}`, email_verified: true, hd: `evil${DOMAIN}` }],
  ])('refuses %s', (_case, info) => {
    expect(() => workspaceEmail(info, DOMAIN)).toThrow(GoogleSignInError)
  })

  it('names why a sign-in was refused, never more', () => {
    expect(failureReason(new GoogleSignInError('not-workspace', 'x'))).toBe('not-workspace')
    expect(failureReason(new Error('User not found: someone@example.co.in'))).toBe('no-account')
    expect(failureReason(new Error('This account is deactivated.'))).toBe('inactive')
    expect(failureReason(new Error('Invalid token response'))).toBe('failed')
    expect(failureReason(undefined)).toBe('failed')
  })

  it('tells the person what to do, by reason; nothing for a plain visit', () => {
    expect(failureMessage('not-workspace', DOMAIN)).toContain(`@${DOMAIN}`)
    expect(failureMessage('no-account', DOMAIN)).toMatch(/super admin/)
    expect(failureMessage('inactive', DOMAIN)).toMatch(/deactivated/)
    expect(failureMessage('failed', DOMAIN)).toMatch(/password/)
    expect(failureMessage(null, DOMAIN)).toBeNull()
    expect(failureMessage('anything-else', DOMAIN)).toBeNull()
  })

  it('is off without its settings, and starts at the users’ Google endpoint when on', () => {
    expect(googleSignInPlugins({})).toEqual([])
    expect(
      googleSignInPlugins({
        GOOGLE_CLIENT_ID: 'id',
        GOOGLE_CLIENT_SECRET: 'secret',
        GOOGLE_WORKSPACE_DOMAIN: DOMAIN,
      }),
    ).toHaveLength(1)
    expect(GOOGLE_SIGN_IN_URL).toBe('/api/users/oauth/google')
  })
})
