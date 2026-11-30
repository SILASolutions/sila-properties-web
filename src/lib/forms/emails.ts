/**
 * The two emails a lead sends (BLUEPRINT §8.1): one to the team that handles it, routed by the
 * form's rules, and the auto-reply to the visitor in their language, written in the CMS.
 */
export type Routing = {
  rules?: { option: string; to?: string[] | null }[] | null
  to?: string[] | null
} | null

/** The inboxes for the option chosen in the division field: the first matching rule, else the defaults. */
export function recipientsFor(routing: Routing | undefined, option: string | undefined): string[] {
  const rule = option ? routing?.rules?.find((r) => r.option === option) : undefined
  return [...new Set((rule?.to?.length ? rule.to : routing?.to) ?? [])]
}

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name

/** Fills {name} and {site} in a CMS template. */
export function fillTemplate(template: string, values: { name: string; site: string }) {
  return template.replaceAll('{name}', firstName(values.name)).replaceAll('{site}', values.site)
}

export type LeadForEmail = {
  id: number | string
  name: string
  email: string
  company?: string | null
  phone?: string | null
  message?: string | null
  pageUrl?: string | null
  locale?: string | null
  source?: string | null
  utm?: { source?: string | null; medium?: string | null; campaign?: string | null } | null
  answers?: unknown
}

/** A form field as the team's email names it: its label, and its options' labels. */
export type FieldForEmail = {
  name?: string | null
  label?: string | null
  options?: { label: string; value: string }[] | null
}

/**
 * For the team: everything they need to reply, and a link to the lead in the admin. The other
 * answers are named by their fields' labels and options ("I am a: Investor"), when the form's
 * fields are given; `about` is the routed choice's label (a project), for the subject.
 */
export function teamEmail(
  lead: LeadForEmail,
  {
    division,
    about,
    form,
    adminUrl,
    fields = [],
  }: {
    division?: string
    about?: string
    form?: string
    adminUrl: string
    fields?: FieldForEmail[]
  },
) {
  const known = new Set(['name', 'company', 'email', 'phone', 'message', 'division', 'consent'])
  const extra = Object.entries((lead.answers ?? {}) as Record<string, unknown>)
    .filter(([key, value]) => !known.has(key) && value !== '' && value !== false)
    .map(([key, value]) => {
      const field = fields.find((candidate) => candidate.name === key)
      const option = field?.options?.find((candidate) => candidate.value === value)
      return [field?.label || key, option?.label ?? String(value)] as const
    })
  const utm = [lead.utm?.source, lead.utm?.medium, lead.utm?.campaign].filter(Boolean).join(' / ')
  const lines = [
    `Name: ${lead.name}`,
    lead.company ? `Company: ${lead.company}` : null,
    `Email: ${lead.email}`,
    lead.phone ? `Phone: ${lead.phone}` : null,
    division ? `Division: ${division}` : null,
    ...extra.map(([key, value]) => `${key}: ${value}`),
    '',
    lead.message ? `${lead.message}\n` : null,
    `Form: ${form ?? '—'}`,
    `Sent from: ${lead.pageUrl ?? '—'}`,
    `Language: ${lead.locale ?? 'en'}`,
    `Source: ${lead.source ?? 'direct'}${utm ? ` (${utm})` : ''}`,
    '',
    `Open the lead: ${adminUrl}/admin/collections/leads/${lead.id}`,
  ]
  const who = lead.company ? `${lead.company} (${lead.name})` : lead.name
  return {
    subject: `New enquiry${division || about ? ` for ${division || about}` : ''}: ${who}`,
    text: lines.filter((line) => line !== null).join('\n'),
  }
}
