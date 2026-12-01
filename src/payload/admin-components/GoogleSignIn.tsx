import { getGoogleSignInConfig } from '@/lib/env'
import { GOOGLE_SIGN_IN_URL } from '@/payload/auth/google'

import { GoogleSignInButton } from './GoogleSignInButton'

/**
 * "Sign in with Google", under the admin's sign-in form (ADR-0031). Shown only when Google
 * sign-in is configured; the password form above it always works too.
 */
export function GoogleSignIn() {
  const google = getGoogleSignInConfig(process.env)
  if (!google) return null
  return <GoogleSignInButton href={GOOGLE_SIGN_IN_URL} domain={google.domain} />
}
