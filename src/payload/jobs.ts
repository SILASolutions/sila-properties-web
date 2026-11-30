import type { TaskConfig } from 'payload'

import { defaultLocale, isLocale, type Locale } from '@/i18n/config'
import { deliver, type SiteEvent } from '@/integrations/events'
import { fillTemplate, recipientsFor, teamEmail } from '@/lib/forms/emails'
import { getServerSideURL } from '@/lib/get-url'

import { closingCutoff } from './access/roles'
import { alertOnLastFailure, EMAIL_RETRIES } from './email-alert'

/**
 * Background tasks (BLUEPRINT §1): emails and webhook deliveries run through the jobs queue, so
 * a slow mail server or receiver never holds up a save, and failures retry.
 */
export const sendEmailTask: TaskConfig<{
  input: { to: string; subject: string; text: string }
  output: object
}> = {
  slug: 'sendEmail',
  label: 'Send email',
  retries: EMAIL_RETRIES,
  onFail: alertOnLastFailure(EMAIL_RETRIES),
  inputSchema: [
    { name: 'to', type: 'email', required: true },
    { name: 'subject', type: 'text', required: true },
    { name: 'text', type: 'textarea', required: true },
  ],
  handler: async ({ input, req }) => {
    await req.payload.sendEmail({ to: input.to, subject: input.subject, text: input.text })
    return { output: {} }
  },
}

export const deliverWebhookTask: TaskConfig<{
  input: { webhook: number; event: SiteEvent }
  output: object
}> = {
  slug: 'deliverWebhook',
  label: 'Deliver webhook',
  retries: { attempts: 5, backoff: { type: 'exponential', delay: 30_000 } },
  inputSchema: [
    { name: 'webhook', type: 'number', required: true },
    { name: 'event', type: 'json', required: true },
  ],
  handler: async ({ input, req }) => {
    await deliver(req.payload, input.webhook, input.event)
    return { output: {} }
  },
}

/**
 * A lead's emails (M8): `team` goes to the inboxes the form routes it to, with a reply-to of the
 * visitor; `visitor` is the form's auto-reply, in the visitor's language. The job holds only the
 * lead's id, so no personal data sits in the jobs table. Reads use their own requests: the local
 * API sets the locale on a request it's given.
 */
export const notifyLeadTask: TaskConfig<{
  input: { lead: number; to: 'team' | 'visitor' }
  output: object
}> = {
  slug: 'notifyLead',
  label: 'Email about a lead',
  retries: EMAIL_RETRIES,
  onFail: alertOnLastFailure(EMAIL_RETRIES),
  inputSchema: [
    { name: 'lead', type: 'number', required: true },
    { name: 'to', type: 'select', options: ['team', 'visitor'], required: true },
  ],
  handler: async ({ input, req: { payload } }) => {
    const lead = await payload.findByID({ collection: 'leads', id: input.lead, depth: 0 })
    const locale = isLocale(lead.locale ?? '') ? (lead.locale as Locale) : defaultLocale
    const formId = typeof lead.sourceForm === 'object' ? lead.sourceForm?.id : lead.sourceForm
    const form = formId
      ? await payload
          .findByID({
            collection: 'forms',
            id: formId,
            depth: 0,
            locale: input.to === 'visitor' ? locale : defaultLocale,
            fallbackLocale: defaultLocale,
          })
          .catch(() => null)
      : null

    if (input.to === 'team') {
      // The answer the form routes on: its routing field, or the division (ADR-0006).
      const field = form?.routing?.field || 'division'
      const option = (lead.answers as Record<string, unknown> | null)?.[field]
      const to = recipientsFor(form?.routing, typeof option === 'string' ? option : undefined)
      if (!to.length) {
        payload.logger.warn(`Lead ${lead.id}: its form routes it to no inbox.`)
        return { output: {} }
      }
      const divisionId = typeof lead.division === 'object' ? lead.division?.id : lead.division
      const division = divisionId
        ? await payload
            .findByID({ collection: 'divisions', id: divisionId, depth: 0, locale: defaultLocale })
            .catch(() => null)
        : null
      // The form's fields name the answers; the routed choice's label names the enquiry.
      const fields = (form?.fields ?? []).map((item) => ({
        name: 'name' in item ? item.name : null,
        label: 'label' in item ? item.label : null,
        options: 'options' in item ? item.options : null,
      }))
      const about = fields
        .find((item) => item.name === field)
        ?.options?.find((item) => item.value === option)?.label
      const { subject, text } = teamEmail(lead, {
        division: division?.name ?? undefined,
        about,
        form: form?.title,
        adminUrl: getServerSideURL(),
        fields,
      })
      await payload.sendEmail({ to: to.join(', '), subject, text, replyTo: lead.email })
      return { output: {} }
    }

    const reply = form?.autoReply
    if (!reply?.enabled || !reply.subject || !reply.body) return { output: {} }
    const settings = await payload.findGlobal({ slug: 'site-settings', locale, depth: 0 })
    const values = { name: lead.name, site: settings.siteName ?? '' }
    await payload.sendEmail({
      to: lead.email,
      subject: fillTemplate(reply.subject, values),
      text: fillTemplate(reply.body, values),
    })
    return { output: {} }
  },
}

/**
 * Closes open jobs past their closing date (BLUEPRINT §8.2), every hour. Public reads already
 * leave them out (src/payload/access/roles.ts); closing them tells HR and webhooks (job.closed).
 */
export const closeExpiredJobsTask: TaskConfig<{ input: object; output: { closed: number } }> = {
  slug: 'closeExpiredJobs',
  label: 'Close expired jobs',
  retries: 2,
  schedule: [{ cron: '0 5 * * * *', queue: 'default' }],
  handler: async ({ req }) => {
    const { docs } = await req.payload.find({
      collection: 'jobs',
      where: {
        and: [{ status: { equals: 'open' } }, { closingDate: { less_than: closingCutoff() } }],
      },
      depth: 0,
      limit: 100,
      overrideAccess: true,
      req,
    })
    for (const job of docs) {
      await req.payload.update({
        collection: 'jobs',
        id: job.id,
        data: { status: 'closed' },
        overrideAccess: true,
        req,
      })
    }
    return { output: { closed: docs.length } }
  },
}

/**
 * The applicant's confirmation (BLUEPRINT §8.2), in their language, from UI Strings. The job
 * holds only the application's id. Reads use their own requests (see notifyLeadTask).
 */
export const notifyApplicationTask: TaskConfig<{
  input: { application: number }
  output: object
}> = {
  slug: 'notifyApplication',
  label: 'Confirm an application',
  retries: EMAIL_RETRIES,
  onFail: alertOnLastFailure(EMAIL_RETRIES),
  inputSchema: [{ name: 'application', type: 'number', required: true }],
  handler: async ({ input, req: { payload } }) => {
    const application = await payload.findByID({
      collection: 'applications',
      id: input.application,
      depth: 0,
    })
    const locale = isLocale(application.locale ?? '')
      ? (application.locale as Locale)
      : defaultLocale
    const jobId = typeof application.job === 'object' ? application.job?.id : application.job
    const [strings, settings, job] = await Promise.all([
      payload.findGlobal({ slug: 'module-strings', locale, depth: 0 }),
      payload.findGlobal({ slug: 'site-settings', locale, depth: 0 }),
      jobId
        ? payload
            .findByID({ collection: 'jobs', id: jobId, locale, depth: 0, overrideAccess: true })
            .catch(() => null)
        : null,
    ])
    const values = {
      name: application.name,
      site: settings.siteName ?? '',
    }
    const words = strings.careers
    const fill = (template: string) =>
      fillTemplate(template, values).replaceAll('{job}', job?.title ?? words.openApplication)
    await payload.sendEmail({
      to: application.email,
      subject: fill(words.confirmationSubject),
      text: fill(words.confirmationBody),
    })
    return { output: {} }
  },
}
