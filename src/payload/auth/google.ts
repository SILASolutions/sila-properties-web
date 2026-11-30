import type { PayloadRequest, Plugin } from 'payload'
import { OAuth2Plugin } from 'payload-oauth2'

import { type EnvSource, getGoogleSignInConfig } from '@/lib/env'
import { getServerSideURL } from '@/lib/get-url'
import { recordAudit } from '@/payload/hooks/audit'

/**
 * "Sign in with Google" for the admin (ADR-0031), through payload-oauth2.
 *
 * - **Who:** only a Google account of SILA's Workspace domain whose email already has an admin
 *   account. Google never creates an account, and the account's roles stay what a super admin
 *   set. A deactivated account is refused by the users' own beforeLogin hook, which the plugin
 *   runs.
 * - **Passwords stay** as the other way in.
 * - **Safety:**
 *   - PKCE ties each sign-in to the browser that started it.
 *   - Google's answer is checked here: a verified email, and both the account's Workspace (`hd`)
 *     and its email domain must be SILA's. The account picker's domain hint is only a convenience.
 *   - The plugin updates the matched user with what `getUserInfo` returns, so it returns the
 *     email alone, and nothing Google says can change a name or a role.
 */
export const GOOGLE_AUTHORIZE_PATH = '/oauth/google'
export const GOOGLE_CALLBACK_PATH = '/oauth/google/callback'
/** Where the login screen's button points. */
export const GOOGLE_SIGN_IN_URL = `/api/users${GOOGLE_AUTHORIZE_PATH}`

/** Why a Google sign-in was refused, as the login screen explains it (`?google=`). */
export type GoogleFailure = 'not-workspace' | 'no-account' | 'inactive' | 'failed'

export class GoogleSignInError extends Error {
  constructor(
    readonly reason: GoogleFailure,
    message: string,
  ) {
    super(message)
    this.name = 'GoogleSignInError'
  }
}

/** What Google's OpenID userinfo endpoint answers (the parts read here). */
export type GoogleUserInfo = { email?: unknown; email_verified?: unknown; hd?: unknown }

/** The signed-in Google account's email, if it's a verified account of the Workspace domain. */
export function workspaceEmail(info: GoogleUserInfo, domain: string): string {
  const email = typeof info.email === 'string' ? info.email.trim().toLowerCase() : ''
  if (!email || info.email_verified !== true) {
    throw new GoogleSignInError('not-workspace', 'Google gave no verified email address.')
  }
  const workspace = typeof info.hd === 'string' ? info.hd.toLowerCase() : ''
  if (workspace !== domain || !email.endsWith(`@${domain}`)) {
    throw new GoogleSignInError('not-workspace', 'Not an account of the Workspace domain.')
  }
  return email
}

/** The reason to show for a failed sign-in, from what the plugin or this module threw. */
export function failureReason(error: unknown): GoogleFailure {
  if (error instanceof GoogleSignInError) return error.reason
  const message = error instanceof Error ? error.message : ''
  if (message.startsWith('User not found')) return 'no-account'
  if (/deactivated/i.test(message)) return 'inactive'
  return 'failed'
}

const USERINFO = 'https://openidconnect.googleapis.com/v1/userinfo'

/** The plugin, when Google sign-in is configured; none otherwise. */
export function googleSignInPlugins(env: EnvSource = process.env): Plugin[] {
  const google = getGoogleSignInConfig(env)
  if (!google) return []
  const authorize = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  // Google's account picker shows only the Workspace's accounts. A hint: checked again below.
  authorize.searchParams.set('hd', google.domain)

  return [
    OAuth2Plugin({
      enabled: true,
      strategyName: 'google',
      useEmailAsIdentity: true,
      serverURL: getServerSideURL(),
      authCollection: 'users',
      clientId: google.clientId,
      clientSecret: google.clientSecret,
      tokenEndpoint: 'https://oauth2.googleapis.com/token',
      providerAuthorizationUrl: authorize.toString(),
      scopes: ['openid', 'email'],
      prompt: 'select_account',
      pkceEnabled: true,
      authorizePath: GOOGLE_AUTHORIZE_PATH,
      callbackPath: GOOGLE_CALLBACK_PATH,
      onUserNotFoundBehavior: 'error',
      getUserInfo: async (accessToken: string, req: PayloadRequest) => {
        const response = await fetch(USERINFO, {
          headers: { authorization: `Bearer ${accessToken}` },
        })
        if (!response.ok) {
          throw new GoogleSignInError('failed', `Google's userinfo answered ${response.status}.`)
        }
        const email = workspaceEmail((await response.json()) as GoogleUserInfo, google.domain)
        req.context = { ...req.context, googleEmail: email }
        return { email }
      },
      successRedirect: async (req: PayloadRequest) => {
        await auditGoogleLogin(req)
        return '/admin'
      },
      failureRedirect: (req: PayloadRequest, error?: unknown) => {
        const reason = failureReason(error)
        // The reason only: never the address that tried (CLAUDE.md).
        req.payload.logger.warn({ msg: 'Google sign-in refused', reason })
        return `/admin/login?google=${reason}`
      },
    }),
  ]
}

/** The audit log's login entry, as a password sign-in gets from the users' afterLogin hook. */
async function auditGoogleLogin(req: PayloadRequest) {
  const email = req.context?.googleEmail
  if (typeof email !== 'string') return
  const { docs } = await req.payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  const user = docs[0]
  if (!user) return
  await recordAudit({ ...req, user: { ...user, collection: 'users' } } as PayloadRequest, {
    action: 'login',
    entity: 'users',
    docId: user.id,
    summary: 'Signed in with Google',
  })
}
