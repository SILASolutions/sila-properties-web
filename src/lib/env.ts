import { z } from 'zod'

/** A plain record, so tests can pass their own values instead of `process.env`. */
export type EnvSource = Readonly<Record<string, string | undefined>>

export class EnvError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'EnvError'
  }
}

// Messages name the variable and the problem, never the value (values can be secrets).
const describeIssues = (error: z.ZodError): string =>
  error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ')

/**
 * Returns a group of variables that must be set together, or null when none of them is set.
 * A partly set group is a configuration mistake, so it throws instead of falling back silently.
 */
function pickGroup<K extends string>(
  env: EnvSource,
  keys: readonly K[],
  label: string,
): Record<K, string> | null {
  const missing = keys.filter((key) => !env[key])
  if (missing.length === keys.length) return null
  if (missing.length > 0) {
    throw new EnvError(`Set all ${label} variables or none. Missing: ${missing.join(', ')}.`)
  }
  return Object.fromEntries(keys.map((key) => [key, env[key]])) as Record<K, string>
}

const coreSchema = z.object({
  DATABASE_URL: z.string().min(1),
  PAYLOAD_SECRET: z.string().min(1),
})

export type CoreEnv = {
  databaseURL: string
  payloadSecret: string
}

/** Variables every environment needs. */
export function getCoreEnv(env: EnvSource): CoreEnv {
  const parsed = coreSchema.safeParse(env)
  if (!parsed.success) {
    const missing = parsed.error.issues.map((issue) => issue.path.join('.'))
    throw new EnvError(
      `Missing required environment variables: ${missing.join(', ')}. See .env.example.`,
    )
  }
  return { databaseURL: parsed.data.DATABASE_URL, payloadSecret: parsed.data.PAYLOAD_SECRET }
}

const S3_KEYS = [
  'S3_ENDPOINT',
  'S3_REGION',
  'S3_ACCESS_KEY_ID',
  'S3_SECRET_ACCESS_KEY',
  'S3_MEDIA_BUCKET',
  'S3_PRIVATE_BUCKET',
] as const

const s3Schema = z.object({
  S3_ENDPOINT: z.url(),
  S3_REGION: z.string().min(1),
  S3_ACCESS_KEY_ID: z.string().min(1),
  S3_SECRET_ACCESS_KEY: z.string().min(1),
  S3_MEDIA_BUCKET: z.string().min(1),
  S3_PRIVATE_BUCKET: z.string().min(1),
})

export type StorageConfig = {
  endpoint: string
  region: string
  accessKeyId: string
  secretAccessKey: string
  mediaBucket: string
  privateBucket: string
  /** The media bucket's public address, which photos load from directly (ADR-0028), or null. */
  mediaPublicURL: string | null
}

const publicURLSchema = z
  .url({ protocol: /^https$/ })
  .transform((value) => value.replace(/\/+$/, ''))

/**
 * The public media bucket's own address (`S3_MEDIA_PUBLIC_URL`), without a trailing slash, or null
 * when it isn't set. Photos then load straight from storage's CDN rather than through Payload's
 * file route, which streams them through a server function (ADR-0028).
 */
export function getMediaPublicURL(env: EnvSource): string | null {
  const value = env.S3_MEDIA_PUBLIC_URL
  if (!value) return null
  const parsed = publicURLSchema.safeParse(value)
  if (!parsed.success) {
    throw new EnvError(`Invalid S3_MEDIA_PUBLIC_URL: ${describeIssues(parsed.error)}`)
  }
  return parsed.data
}

/**
 * Supabase Storage through its S3-compatible API (ADR-0001). Returns null when no S3 variable is
 * set, in which case uploads stay on local disk.
 */
export function getStorageConfig(env: EnvSource): StorageConfig | null {
  const values = pickGroup(env, S3_KEYS, 'S3')
  if (!values) return null
  const parsed = s3Schema.safeParse(values)
  if (!parsed.success) throw new EnvError(`Invalid S3 settings: ${describeIssues(parsed.error)}`)
  const s3 = parsed.data
  return {
    endpoint: s3.S3_ENDPOINT,
    region: s3.S3_REGION,
    accessKeyId: s3.S3_ACCESS_KEY_ID,
    secretAccessKey: s3.S3_SECRET_ACCESS_KEY,
    mediaBucket: s3.S3_MEDIA_BUCKET,
    privateBucket: s3.S3_PRIVATE_BUCKET,
    mediaPublicURL: getMediaPublicURL(env),
  }
}

const SMTP_KEYS = [
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_USER',
  'SMTP_PASS',
  'EMAIL_FROM',
  'EMAIL_FROM_NAME',
] as const

const smtpSchema = z.object({
  SMTP_HOST: z.string().min(1),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535),
  SMTP_USER: z.string().min(1),
  SMTP_PASS: z.string().min(1),
  EMAIL_FROM: z.email(),
  EMAIL_FROM_NAME: z.string().min(1),
})

export type SmtpConfig = {
  host: string
  port: number
  /** Port 465 uses TLS from the start; 587 upgrades with STARTTLS. */
  secure: boolean
  user: string
  pass: string
  from: string
  fromName: string
}

/**
 * Google Workspace (Gmail) over SMTP (ADR-0001). Returns null when SMTP isn't configured, in
 * which case Payload writes emails to the console.
 */
export function getSmtpConfig(env: EnvSource): SmtpConfig | null {
  const values = pickGroup(env, SMTP_KEYS, 'SMTP')
  if (!values) return null
  const parsed = smtpSchema.safeParse(values)
  if (!parsed.success) throw new EnvError(`Invalid SMTP settings: ${describeIssues(parsed.error)}`)
  const smtp = parsed.data
  return {
    host: smtp.SMTP_HOST,
    port: smtp.SMTP_PORT,
    secure: smtp.SMTP_PORT === 465,
    user: smtp.SMTP_USER,
    pass: smtp.SMTP_PASS,
    from: smtp.EMAIL_FROM,
    fromName: smtp.EMAIL_FROM_NAME,
  }
}

const GOOGLE_KEYS = ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_WORKSPACE_DOMAIN'] as const

const googleSchema = z.object({
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  GOOGLE_WORKSPACE_DOMAIN: z
    .string()
    .regex(/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i, 'a domain such as example.com')
    .transform((domain) => domain.toLowerCase()),
})

export type GoogleSignInConfig = {
  clientId: string
  clientSecret: string
  /** Only Google accounts of this Workspace domain may sign in (ADR-0031). */
  domain: string
}

/**
 * "Sign in with Google" for the admin (ADR-0031). Returns null when it isn't configured, in
 * which case the admin signs in with passwords only.
 */
export function getGoogleSignInConfig(env: EnvSource): GoogleSignInConfig | null {
  const values = pickGroup(env, GOOGLE_KEYS, 'GOOGLE')
  if (!values) return null
  const parsed = googleSchema.safeParse(values)
  if (!parsed.success) {
    throw new EnvError(`Invalid Google sign-in settings: ${describeIssues(parsed.error)}`)
  }
  return {
    clientId: parsed.data.GOOGLE_CLIENT_ID,
    clientSecret: parsed.data.GOOGLE_CLIENT_SECRET,
    domain: parsed.data.GOOGLE_WORKSPACE_DOMAIN,
  }
}
