'use client'

import { Button } from '@payloadcms/ui'
import { useSearchParams } from 'next/navigation'

import { failureMessage } from '@/payload/auth/google-messages'

/**
 * The button itself: a plain link, so the browser goes to Google and back (the sign-in starts
 * with a redirect, not a page Next.js can draw).
 */
export function GoogleSignInButton({ href, domain }: { href: string; domain: string }) {
  const message = failureMessage(useSearchParams().get('google'), domain)
  return (
    <div className="sila-google-signin">
      <p className="sila-google-signin__or">or</p>
      {message ? (
        <p className="sila-google-signin__error" role="alert">
          {message}
        </p>
      ) : null}
      <Button el="anchor" url={href} buttonStyle="secondary" size="large" margin={false}>
        Sign in with Google
      </Button>
    </div>
  )
}
