import { nodemailerAdapter } from '@payloadcms/email-nodemailer'

import { getSmtpConfig } from '@/lib/env'

/**
 * Google Workspace (Gmail) over SMTP (ADR-0001). Without the SMTP variables, Payload writes
 * emails to the console instead of sending them.
 */
export const emailAdapter = () => {
  const smtp = getSmtpConfig(process.env)
  if (!smtp) return undefined

  return nodemailerAdapter({
    defaultFromAddress: smtp.from,
    defaultFromName: smtp.fromName,
    transportOptions: {
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: { user: smtp.user, pass: smtp.pass },
    },
  })
}
