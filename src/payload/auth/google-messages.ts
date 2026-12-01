import type { GoogleFailure } from './google'

/** What a refused Google sign-in tells the person (`?google=` on the sign-in screen, ADR-0031). */
export function failureMessage(reason: string | null, domain: string): string | null {
  switch (reason as GoogleFailure | null) {
    case 'not-workspace':
      return `Use your SILA Google account (@${domain}).`
    case 'no-account':
      return 'There’s no admin account for that Google account yet. Ask a super admin to add you.'
    case 'inactive':
      return 'This account is deactivated. Ask a super admin if you need it back.'
    case 'failed':
      return 'Google sign-in didn’t work. Try again, or sign in with your password.'
    default:
      return null
  }
}
