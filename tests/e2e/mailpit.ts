import { config as loadEnv } from 'dotenv'

/**
 * Where the e2e tests find Mailpit, the test mailbox (docker-compose.yml). A computer that runs
 * both SILA sites maps the second site's Mailpit to other ports and sets `MAILPIT_URL` and
 * `MAILPIT_SMTP_PORT` in .env.local. Only those two keys are read here, into a separate object,
 * so the rest of .env.local never reaches the test process. The defaults are Mailpit's own ports.
 */
const local: Record<string, string> = {}
loadEnv({ path: ['.env.local', '.env'], processEnv: local })

const read = (key: string): string | undefined => process.env[key] || local[key] || undefined

export const MAILPIT_URL = read('MAILPIT_URL') ?? 'http://localhost:8025'
export const MAILPIT_SMTP_PORT = read('MAILPIT_SMTP_PORT') ?? '1025'
