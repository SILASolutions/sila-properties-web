import { payloadClient } from '@/lib/cms'
import { submitForm } from '@/lib/forms/submit'

/** Every public form posts here (BLUEPRINT §8.1; src/lib/forms/submit.ts). */
export async function POST(request: Request) {
  return submitForm(request, {
    payload: await payloadClient(),
    turnstileSecret: process.env.TURNSTILE_SECRET_KEY || undefined,
    production: process.env.NODE_ENV === 'production',
    secret: process.env.PAYLOAD_SECRET ?? '',
  })
}
