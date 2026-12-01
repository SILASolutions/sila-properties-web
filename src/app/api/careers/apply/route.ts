import { payloadClient } from '@/lib/cms'
import { applyForJob } from '@/lib/careers/apply'

/** The careers application form posts here (BLUEPRINT §8.2; src/lib/careers/apply.ts). */
export async function POST(request: Request) {
  return applyForJob(request, {
    payload: await payloadClient(),
    turnstileSecret: process.env.TURNSTILE_SECRET_KEY || undefined,
    production: process.env.NODE_ENV === 'production',
    secret: process.env.PAYLOAD_SECRET ?? '',
  })
}
