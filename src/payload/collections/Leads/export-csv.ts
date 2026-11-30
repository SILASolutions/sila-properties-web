import type { PayloadHandler, Where } from 'payload'

import type { Lead } from '@/payload-types'

import { hasRole } from '../../access/roles'
import { recordAudit } from '../../hooks/audit'

/**
 * GET /api/leads/export.csv (BLUEPRINT §8.1): the leads the list shows (its filters and search
 * ride along), as a spreadsheet. Sales and super admins only. The audit log records how many were
 * exported, never who. Each lead's project, who they are and their visit date have their own
 * columns (ADR-0006); this site has no divisions, so there's no division column.
 */
type Row = Record<string, string | number | boolean | null | undefined>

/** A cell a spreadsheet won't run as a formula, quoted. */
function cell(value: Row[string]): string {
  let text = value === null || value === undefined ? '' : String(value)
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}

/** CSV with a byte-order mark, so spreadsheets read names in any script correctly. */
export function toCsv(rows: Row[], columns: string[]): string {
  const lines = [
    columns.map(cell).join(','),
    ...rows.map((row) => columns.map((c) => cell(row[c])).join(',')),
  ]
  return `\uFEFF${lines.join('\r\n')}\r\n`
}

const nameOf = (value: unknown, field: string) =>
  value && typeof value === 'object' ? ((value as Record<string, unknown>)[field] as string) : ''

export const LEAD_COLUMNS = [
  'received',
  'name',
  'company',
  'email',
  'phone',
  'project',
  'iAm',
  'visitDate',
  'status',
  'assignee',
  'source',
  'utmSource',
  'utmMedium',
  'utmCampaign',
  'form',
  'sentFrom',
  'language',
  'message',
]

export function leadRow(lead: Lead): Row {
  return {
    received: lead.createdAt,
    name: lead.name,
    company: lead.company,
    email: lead.email,
    phone: lead.phone,
    project: nameOf(lead.project, 'name'),
    iAm: lead.profile,
    visitDate: lead.visitDate?.slice(0, 10),
    status: lead.status,
    assignee: nameOf(lead.assignee, 'name') || nameOf(lead.assignee, 'email'),
    source: lead.source,
    utmSource: lead.utm?.source,
    utmMedium: lead.utm?.medium,
    utmCampaign: lead.utm?.campaign,
    form: nameOf(lead.sourceForm, 'title'),
    sentFrom: lead.pageUrl,
    language: lead.locale,
    message: lead.message,
  }
}

export const exportLeadsCsv: PayloadHandler = async (req) => {
  if (!hasRole(req.user, 'superAdmin', 'sales')) {
    return Response.json({ error: 'forbidden' }, { status: 403 })
  }
  // The list's filters, and its search box (name, email or company).
  const filters = (req.query?.where ?? undefined) as Where | undefined
  const search = typeof req.query?.search === 'string' ? req.query.search.trim() : ''
  const searched: Where | undefined = search
    ? { or: ['name', 'email', 'company'].map((field) => ({ [field]: { like: search } })) }
    : undefined
  const where: Where | undefined =
    filters && searched ? { and: [filters, searched] } : (filters ?? searched)
  const { docs } = await req.payload.find({
    collection: 'leads',
    where,
    sort: '-createdAt',
    depth: 1,
    pagination: false,
    overrideAccess: false,
    user: req.user,
    req,
  })
  await recordAudit(req, {
    action: 'export',
    entity: 'leads',
    summary: `Exported ${docs.length} lead${docs.length === 1 ? '' : 's'} as CSV`,
  })
  const date = new Date().toISOString().slice(0, 10)
  return new Response(toCsv(docs.map(leadRow), LEAD_COLUMNS), {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="leads-${date}.csv"`,
      'cache-control': 'no-store',
    },
  })
}
